"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { workHref } from "@/lib/urls";
import { describeAdminError } from "@/lib/admin-error";
import { resizeImageForUpload } from "@/lib/image-resize";
import { extractYoutubeVideoId, fetchYoutubeThumbnailUrl } from "@/lib/youtube-oembed";
import { fetchYoutubeViewCount, isYoutubeApiConfigured } from "@/lib/youtube-views";
import type {
  Category,
  Client,
  ContentType,
  DataSource,
  DatePrecision,
  PlatformStatus,
  Tag,
  Work,
} from "@/types/database";

function storagePathFromUrl(url: string | null): string | null {
  if (!url) return null;
  const marker = "/storage/v1/object/public/media/";
  const idx = url.indexOf(marker);
  return idx === -1 ? null : url.slice(idx + marker.length);
}

function emptyWork(): Omit<Work, "id" | "created_at" | "updated_at"> {
  return {
    title: "",
    category_id: null,
    primary_content_type_id: null,
    summary: null,
    instagram_url: null,
    instagram_view_count: null,
    instagram_data_source: null,
    instagram_last_synced_at: null,
    instagram_status: "public",
    youtube_url: null,
    youtube_view_count: null,
    youtube_data_source: null,
    youtube_last_synced_at: null,
    youtube_status: "public",
    other_url: null,
    manual_historical_view_count: null,
    cover_image_url: null,
    published_at: null,
    published_at_precision: null,
    is_featured: false,
    project_type: "standard",
    series_id: null,
    status: "draft",
    client_name: null,
    like_count: null,
    comment_count: null,
    share_count: null,
    save_count: null,
    display_order: 0,
  };
}

function toIntOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(n) : null;
}

/**
 * 作品新增／編輯表單。
 *
 * 平台公開／典藏／非公開狀態，沿用既有架構（PROJECT_PLAN.md／full_init.sql
 * 已確認的設計）：不是另外做一個狀態欄位，而是直接看「有沒有填網址」——
 * 網址留空就代表這個平台「沒有公開版本／已典藏」，不會假裝有一個不存在的
 * 平台連結。手動歷史觀看數（不綁定平台）則是完全獨立的欄位，兩者都典藏時
 * 用這個欄位記錄數字，不會塞進 instagram_view_count／youtube_view_count。
 */
export function WorkForm({
  initialWork,
  initialTagIds,
  categories,
  contentTypes,
  allTags,
  clients,
}: {
  initialWork: Work | null;
  initialTagIds: string[];
  categories: Category[];
  contentTypes: ContentType[];
  allTags: Tag[];
  clients: Client[];
}) {
  const router = useRouter();
  const [currentId, setCurrentId] = useState<string | null>(initialWork?.id ?? null);
  const [form, setForm] = useState<Omit<Work, "id" | "created_at" | "updated_at">>(
    initialWork ?? emptyWork()
  );
  const [tagIds, setTagIds] = useState<string[]>(initialTagIds);
  const [newTagName, setNewTagName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [fetchingCover, setFetchingCover] = useState(false);
  const [syncingViews, setSyncingViews] = useState<"instagram" | "youtube" | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const isNew = currentId === null;

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleTag(tagId: string) {
    setTagIds((prev) => (prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]));
  }

  async function handleCoverUpload(file: File) {
    setUploading(true);
    setMessage(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      // 手機直出的原圖常常好幾MB又過寬，先在瀏覽器裡縮小、轉成WebP再上傳，
      // 減少訪客看作品時要下載的封面圖檔案大小（已經夠小的圖片維持原檔）。
      const uploadFile = await resizeImageForUpload(file);
      const ext = uploadFile.name.split(".").pop() ?? "jpg";
      const path = `works/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("media").upload(path, uploadFile, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: publicUrlData } = supabase.storage.from("media").getPublicUrl(path);
      const oldPath = storagePathFromUrl(form.cover_image_url);
      update("cover_image_url", publicUrlData.publicUrl as string);
      if (oldPath) await supabase.storage.from("media").remove([oldPath]);
      setMessage({ type: "ok", text: "封面已上傳，記得按「儲存草稿」或「正式發布」才會真正套用。" });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("封面上傳", e) });
    } finally {
      setUploading(false);
    }
  }

  /**
   * 自動取得封面：YouTube 用官方公開的 oEmbed 端點（不需要金鑰），取得縮圖後
   * 嘗試下載並重新上傳到 Supabase Storage（避免原始網址未來失效）；如果瀏覽器
   * CORS 限制導致下載失敗，退而求其次直接使用 YouTube 原始縮圖網址，並明確
   * 告知您這個情況。Instagram 目前沒有免金鑰、官方支援的公開端點可以這樣做
   * （需要 App Review 授權的 Graph API，純靜態網站沒有後端能安全保管金鑰），
   * 不會嘗試用不穩定的網頁爬蟲代替，所以 Instagram 封面仍然只能手動上傳。
   */
  async function handleAutoFetchCover() {
    setFetchingCover(true);
    setMessage(null);
    try {
      if (form.instagram_url && !form.youtube_url) {
        setMessage({
          type: "error",
          text:
            "自動取得封面失敗：Instagram 目前沒有免金鑰、官方支援的公開端點可以取得影片縮圖（需要 App Review 授權，本網站是純靜態架構、沒有後端能安全保管金鑰）。請手動上傳封面，或填寫 YouTube 網址改用 YouTube 自動取得。",
        });
        return;
      }
      if (!form.youtube_url) {
        setMessage({ type: "error", text: "自動取得封面失敗：請先填寫 Instagram 或 YouTube 網址。" });
        return;
      }
      const videoId = extractYoutubeVideoId(form.youtube_url);
      if (!videoId) {
        setMessage({ type: "error", text: "自動取得封面失敗：YouTube 網址格式無法辨識，請確認網址正確。" });
        return;
      }
      const thumbUrl = await fetchYoutubeThumbnailUrl(form.youtube_url);
      try {
        const imgRes = await fetch(thumbUrl);
        if (!imgRes.ok) throw new Error(`下載縮圖失敗（HTTP ${imgRes.status}）`);
        const blob = await imgRes.blob();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const supabase: any = createClient();
        const path = `works/${Date.now()}-youtube-thumb.jpg`;
        const { error: uploadError } = await supabase.storage
          .from("media")
          .upload(path, blob, { upsert: true, contentType: blob.type || "image/jpeg" });
        if (uploadError) throw uploadError;
        const { data: publicUrlData } = supabase.storage.from("media").getPublicUrl(path);
        update("cover_image_url", publicUrlData.publicUrl as string);
        setMessage({ type: "ok", text: "已從 YouTube 取得封面，並儲存至 Supabase Storage。" });
      } catch (reupErr) {
        update("cover_image_url", thumbUrl);
        setMessage({
          type: "error",
          text: `已取得 YouTube 縮圖，但瀏覽器限制無法重新儲存至 Supabase Storage（${
            reupErr instanceof Error ? reupErr.message : String(reupErr)
          }），暫時直接使用 YouTube 原始縮圖網址；如果未來這個網址失效，請用「重新取得」或手動上傳更換。`,
        });
      }
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("自動取得封面", e) });
    } finally {
      setFetchingCover(false);
    }
  }

  /**
   * 「立即更新觀看數」：YouTube 用官方 YouTube Data API v3 真的取得目前觀看數
   * （需要您自己設定 NEXT_PUBLIC_YOUTUBE_API_KEY，見 youtube-views.ts 的說明，
   * 沒設定時清楚告知，不假裝已串接）；Instagram 沒有安全可用的官方端點可以
   * 這樣做，固定顯示說明、不嘗試爬蟲。失敗時完全不動原本的數字與更新時間，
   * 不會用0或任何猜測值覆蓋「最後一次成功更新」的資料。
   */
  async function handleSyncViews(platform: "instagram" | "youtube") {
    setSyncingViews(platform);
    setMessage(null);
    try {
      if (platform === "instagram") {
        setMessage({
          type: "error",
          text:
            "立即更新觀看數失敗：Instagram 沒有安全、免金鑰的官方端點可以取得觀看數（需要 Graph API 的 OAuth 授權，屬於帳號專屬密鑰，不適合放進純靜態網站）。請手動輸入目前的觀看數。",
        });
        return;
      }
      if (!isYoutubeApiConfigured()) {
        setMessage({
          type: "error",
          text: "立即更新觀看數失敗：尚未設定 YouTube Data API 金鑰（NEXT_PUBLIC_YOUTUBE_API_KEY），請先完成設定（見 web/src/lib/youtube-views.ts 的說明），目前請手動輸入觀看數，原有數字不會被清空。",
        });
        return;
      }
      if (!form.youtube_url) {
        setMessage({ type: "error", text: "立即更新觀看數失敗：請先填寫 YouTube 網址。" });
        return;
      }
      const videoId = extractYoutubeVideoId(form.youtube_url);
      if (!videoId) {
        setMessage({ type: "error", text: "立即更新觀看數失敗：YouTube 網址格式無法辨識。" });
        return;
      }
      const count = await fetchYoutubeViewCount(videoId);
      update("youtube_view_count", count);
      update("youtube_data_source", "api_auto");
      update("youtube_last_synced_at", new Date().toISOString());
      setMessage({ type: "ok", text: `已從 YouTube API 更新觀看數為 ${count.toLocaleString()}，記得按「儲存」才會真正套用。` });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("觀看數同步", e) });
    } finally {
      setSyncingViews(null);
    }
  }

  async function syncTags(workId: string) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase: any = createClient();
    const { error: deleteError } = await supabase.from("work_tags").delete().eq("work_id", workId);
    if (deleteError) throw deleteError;
    if (tagIds.length > 0) {
      const { error: insertError } = await supabase
        .from("work_tags")
        .insert(tagIds.map((tagId) => ({ work_id: workId, tag_id: tagId })));
      if (insertError) throw insertError;
    }
  }

  /** 合作業主打了一個不存在的新名稱時，自動在 clients 表建立一列，業主管理頁才會立刻看得到。 */
  async function ensureClientExists(name: string) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase: any = createClient();
    const { data: existing, error: lookupError } = await supabase
      .from("clients")
      .select("id")
      .eq("name", name)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existing) return;
    const { error: insertError } = await supabase
      .from("clients")
      .insert({ name, sort_order: clients.length + 1 });
    if (insertError) throw insertError;
    clients.push({
      id: `pending-${name}`,
      name,
      logo_url: null,
      sort_order: clients.length + 1,
      show_on_homepage: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  async function save(targetStatus: "draft" | "published") {
    if (saving !== null) return; // 防止重複點擊造成重複送出
    if (!form.title.trim()) {
      setMessage({ type: "error", text: "新增作品失敗：請先填寫作品名稱。" });
      return;
    }
    if (form.published_at && Number.isNaN(new Date(form.published_at).getTime())) {
      setMessage({ type: "error", text: "新增作品失敗：發布日期格式不正確，請重新選擇日期或清空。" });
      return;
    }
    setSaving(targetStatus);
    setMessage(null);
    const actionLabel = isNew ? "新增作品" : "儲存作品";
    try {
      const clientName = form.client_name?.trim() || null;
      if (clientName) {
        try {
          await ensureClientExists(clientName);
        } catch (clientErr) {
          // 新增業主失敗不應該擋下整支作品的儲存，只提醒您，作品本身照樣存檔。
          setMessage({ type: "error", text: describeAdminError("新增業主", clientErr) });
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const payload = { ...form, client_name: clientName, status: targetStatus };
      if (isNew) {
        const { data, error } = await supabase.from("works").insert(payload).select("id").single();
        if (error) throw error;
        const newId = data.id as string;
        setCurrentId(newId);
        try {
          await syncTags(newId);
        } catch (tagErr) {
          setMessage({ type: "error", text: describeAdminError("次要標籤儲存", tagErr) });
        }
        setMessage({ type: "ok", text: `已新增並設為「${targetStatus === "published" ? "已發布" : "草稿"}」。` });
        router.replace(`/admin/works/edit/?id=${newId}`);
      } else {
        const { error } = await supabase.from("works").update(payload).eq("id", currentId);
        if (error) throw error;
        try {
          await syncTags(currentId as string);
        } catch (tagErr) {
          setMessage({ type: "error", text: describeAdminError("次要標籤儲存", tagErr) });
        }
        update("status", targetStatus);
        setMessage({ type: "ok", text: `已儲存並設為「${targetStatus === "published" ? "已發布" : "草稿"}」。` });
      }
    } catch (e) {
      // 失敗時不清空表單內容／封面，維持原本填寫的資料，讓您可以直接修正後重試。
      setMessage({ type: "error", text: describeAdminError(actionLabel, e) });
    } finally {
      setSaving(null);
    }
  }

  async function addNewTag() {
    const name = newTagName.trim();
    if (!name) return;
    const existing = allTags.find((t) => t.name === name);
    if (existing) {
      if (!tagIds.includes(existing.id)) toggleTag(existing.id);
      setNewTagName("");
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase: any = createClient();
    const { data, error } = await supabase.from("tags").insert({ name }).select("id").single();
    if (error) {
      setMessage({ type: "error", text: describeAdminError("新增標籤", error) });
      return;
    }
    allTags.push({ id: data.id, name, created_at: new Date().toISOString() });
    toggleTag(data.id);
    setNewTagName("");
  }

  async function deleteWork() {
    if (!currentId || saving !== null) return;
    const ok = window.confirm(`確定要刪除作品「${form.title}」嗎？這個動作無法復原。`);
    if (!ok) return;
    setSaving("delete");
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const { error } = await supabase.from("works").delete().eq("id", currentId);
      if (error) throw error;
      router.push("/admin/works/");
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("刪除作品", e) });
      setSaving(null);
    }
  }

  const dataSourceOptions: { value: DataSource; label: string }[] = [
    { value: "manual", label: "手動填寫" },
    { value: "api_auto", label: "自動同步（API）" },
  ];
  const platformStatusOptions: { value: PlatformStatus; label: string }[] = [
    { value: "public", label: "公開" },
    { value: "archived", label: "典藏" },
    { value: "private", label: "非公開" },
  ];
  const precisionOptions: { value: DatePrecision; label: string }[] = [
    { value: "day", label: "完整日期" },
    { value: "month", label: "年月" },
    { value: "year", label: "僅年份" },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-deep-blue">{isNew ? "新增作品" : `編輯作品：${initialWork?.title}`}</h1>
        <Link href="/admin/works/" className="text-xs text-deep-blue/50 underline">
          ← 回作品列表
        </Link>
      </div>

      {message && (
        <p className={`text-sm ${message.type === "ok" ? "text-green-700" : "text-red-600"}`}>{message.text}</p>
      )}

      {/* 封面圖片 */}
      <section className="space-y-2 rounded-xl border border-deep-blue/10 bg-white p-4">
        <h2 className="text-sm font-bold text-deep-blue">影片封面（9:16直式，選填）</h2>
        <div className="flex items-start gap-4">
          <div className="relative h-40 w-[90px] shrink-0 overflow-hidden rounded bg-ice-blue/30">
            {form.cover_image_url && (
              <Image src={form.cover_image_url} alt="封面預覽" fill className="object-cover" />
            )}
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex flex-wrap gap-2">
              <label className="inline-block cursor-pointer rounded border border-deep-blue/20 px-3 py-1.5 text-deep-blue hover:bg-ice-blue/40">
                {uploading ? "上傳中..." : "上傳／更換封面（JPG/PNG/WebP）"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleCoverUpload(file);
                  }}
                />
              </label>
              <button
                type="button"
                disabled={fetchingCover || (!form.instagram_url && !form.youtube_url)}
                onClick={() => void handleAutoFetchCover()}
                className="rounded border border-deep-blue/20 px-3 py-1.5 text-deep-blue hover:bg-ice-blue/40 disabled:opacity-40"
              >
                {fetchingCover ? "取得中..." : form.cover_image_url ? "重新取得封面" : "自動取得封面"}
              </button>
            </div>
            <p className="text-deep-blue/40">
              沒有封面也能儲存草稿或發布；填好 Instagram／YouTube 網址後可以點「自動取得封面」，YouTube
              支援官方公開端點自動抓取，Instagram 目前僅支援手動上傳（說明見下方按鈕的錯誤訊息）。手動上傳的圖片不會被自動取得覆蓋，除非您自己再按一次。
            </p>
          </div>
        </div>
      </section>

      {/* 基本資料 */}
      <section className="space-y-3 rounded-xl border border-deep-blue/10 bg-white p-4">
        <h2 className="text-sm font-bold text-deep-blue">基本資料</h2>
        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">作品名稱 *</span>
          <input
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">發布日期</span>
            <input
              type="date"
              value={form.published_at ?? ""}
              onChange={(e) => update("published_at", e.target.value || null)}
              className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">日期精確度</span>
            <select
              value={form.published_at_precision ?? ""}
              onChange={(e) => update("published_at_precision", (e.target.value || null) as DatePrecision | null)}
              className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
            >
              <option value="">—</option>
              {precisionOptions.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">產業分類</span>
            <select
              value={form.category_id ?? ""}
              onChange={(e) => update("category_id", e.target.value || null)}
              className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
            >
              <option value="">—</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.display_name_short}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">主要內容類型</span>
            <select
              value={form.primary_content_type_id ?? ""}
              onChange={(e) => update("primary_content_type_id", e.target.value || null)}
              className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
            >
              <option value="">—</option>
              {contentTypes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_zh}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">合作業主</span>
          <input
            value={form.client_name ?? ""}
            onChange={(e) => update("client_name", e.target.value || null)}
            list="client-names"
            className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
          />
          <datalist id="client-names">
            {clients.map((c) => (
              <option key={c.id} value={c.name} />
            ))}
          </datalist>
          <p className="text-xs text-deep-blue/40">可直接輸入既有業主名稱，或輸入全新名稱直接新增業主，不需要離開這個頁面。</p>
        </label>

        <div className="space-y-2">
          <span className="text-xs text-deep-blue/60">次要標籤</span>
          <div className="flex flex-wrap gap-1.5">
            {allTags.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleTag(t.id)}
                className={`rounded-full border px-2.5 py-1 text-xs ${
                  tagIds.includes(t.id)
                    ? "border-deep-blue bg-deep-blue text-white"
                    : "border-deep-blue/20 text-deep-blue/60 hover:border-deep-blue/50"
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="新增標籤名稱"
              className="w-40 rounded border border-deep-blue/20 px-2 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => void addNewTag()}
              className="rounded border border-deep-blue/20 px-2 py-1 text-xs text-deep-blue hover:bg-ice-blue/40"
            >
              ＋加入
            </button>
          </div>
        </div>
      </section>

      {/* Instagram */}
      <section className="space-y-3 rounded-xl border border-deep-blue/10 bg-white p-4">
        <h2 className="text-sm font-bold text-deep-blue">Instagram（選填——留空代表沒有公開版本／已典藏）</h2>
        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">Instagram 網址</span>
          <input
            value={form.instagram_url ?? ""}
            onChange={(e) => update("instagram_url", e.target.value || null)}
            placeholder="https://www.instagram.com/reel/..."
            className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
          />
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">IG 觀看數</span>
            <div className="flex gap-1">
              <input
                type="number"
                value={form.instagram_view_count ?? ""}
                onChange={(e) => update("instagram_view_count", toIntOrNull(e.target.value))}
                className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                disabled={syncingViews !== null}
                onClick={() => void handleSyncViews("instagram")}
                title="立即更新觀看數"
                className="shrink-0 rounded border border-deep-blue/20 px-2 text-xs text-deep-blue hover:bg-ice-blue/40 disabled:opacity-40"
              >
                {syncingViews === "instagram" ? "..." : "↻"}
              </button>
            </div>
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">平台狀態</span>
            <select
              value={form.instagram_status}
              onChange={(e) => update("instagram_status", e.target.value as PlatformStatus)}
              className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
            >
              {platformStatusOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">數據來源</span>
            <select
              value={form.instagram_data_source ?? ""}
              onChange={(e) => update("instagram_data_source", (e.target.value || null) as DataSource | null)}
              className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
            >
              <option value="">—</option>
              {dataSourceOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">數據更新時間</span>
            <input
              type="datetime-local"
              value={form.instagram_last_synced_at?.slice(0, 16) ?? ""}
              onChange={(e) => update("instagram_last_synced_at", e.target.value ? new Date(e.target.value).toISOString() : null)}
              className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
            />
          </label>
        </div>
      </section>

      {/* YouTube */}
      <section className="space-y-3 rounded-xl border border-deep-blue/10 bg-white p-4">
        <h2 className="text-sm font-bold text-deep-blue">YouTube（選填——留空代表沒有公開版本／已典藏）</h2>
        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">YouTube 網址</span>
          <input
            value={form.youtube_url ?? ""}
            onChange={(e) => update("youtube_url", e.target.value || null)}
            onBlur={() => {
              // 填好網址、游標移開時，如果已經設定YouTube API金鑰就自動取得一次
              // 觀看數，不需要每次都手動按「立即更新」；沒設定金鑰時安靜略過，
              // 不彈錯誤訊息打斷您填表單的節奏（手動按鈕仍然可以明確觸發並看到原因）。
              if (form.youtube_url && isYoutubeApiConfigured()) void handleSyncViews("youtube");
            }}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
          />
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">YT 觀看數</span>
            <div className="flex gap-1">
              <input
                type="number"
                value={form.youtube_view_count ?? ""}
                onChange={(e) => update("youtube_view_count", toIntOrNull(e.target.value))}
                className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                disabled={syncingViews !== null}
                onClick={() => void handleSyncViews("youtube")}
                title="立即更新觀看數（YouTube Data API）"
                className="shrink-0 rounded border border-deep-blue/20 px-2 text-xs text-deep-blue hover:bg-ice-blue/40 disabled:opacity-40"
              >
                {syncingViews === "youtube" ? "..." : "↻"}
              </button>
            </div>
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">平台狀態</span>
            <select
              value={form.youtube_status}
              onChange={(e) => update("youtube_status", e.target.value as PlatformStatus)}
              className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
            >
              {platformStatusOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">數據來源</span>
            <select
              value={form.youtube_data_source ?? ""}
              onChange={(e) => update("youtube_data_source", (e.target.value || null) as DataSource | null)}
              className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
            >
              <option value="">—</option>
              {dataSourceOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">數據更新時間</span>
            <input
              type="datetime-local"
              value={form.youtube_last_synced_at?.slice(0, 16) ?? ""}
              onChange={(e) => update("youtube_last_synced_at", e.target.value ? new Date(e.target.value).toISOString() : null)}
              className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
            />
          </label>
        </div>
      </section>

      {/* 備份連結與手動歷史觀看數 */}
      <section className="space-y-3 rounded-xl border border-deep-blue/10 bg-white p-4">
        <h2 className="text-sm font-bold text-deep-blue">備份連結／典藏作品的歷史觀看數</h2>
        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">備份影片網址（例如 Google Drive 分享連結）</span>
          <input
            value={form.other_url ?? ""}
            onChange={(e) => update("other_url", e.target.value || null)}
            className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">
            手動歷史觀看數（不綁定平台——用於IG/YT皆已典藏、但曾經有確切觀看數字的作品）
          </span>
          <input
            type="number"
            value={form.manual_historical_view_count ?? ""}
            onChange={(e) => update("manual_historical_view_count", toIntOrNull(e.target.value))}
            className="w-full max-w-[200px] rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
          />
        </label>
      </section>

      {/* 作品介紹 */}
      <section className="space-y-2 rounded-xl border border-deep-blue/10 bg-white p-4">
        <h2 className="text-sm font-bold text-deep-blue">作品介紹</h2>
        <textarea
          value={form.summary ?? ""}
          onChange={(e) => update("summary", e.target.value || null)}
          rows={4}
          className="w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm"
        />
      </section>

      {/* 操作按鈕 */}
      <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-xl border border-deep-blue/10 bg-white/95 p-4 shadow-lg backdrop-blur">
        <button
          type="button"
          disabled={saving !== null}
          onClick={() => void save("draft")}
          className="rounded-full border-2 border-deep-blue px-4 py-2 text-sm font-bold text-deep-blue disabled:opacity-50"
        >
          {saving === "draft" ? "儲存中..." : "儲存草稿"}
        </button>
        <button
          type="button"
          disabled={saving !== null}
          onClick={() => void save("published")}
          className="rounded-full bg-deep-blue px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
        >
          {saving === "published" ? "發布中..." : "正式發布"}
        </button>
        {!isNew && form.status === "published" && (
          <button
            type="button"
            disabled={saving !== null}
            onClick={() => void save("draft")}
            className="rounded-full border border-deep-blue/30 px-4 py-2 text-sm text-deep-blue disabled:opacity-50"
          >
            取消發布
          </button>
        )}
        {!isNew && currentId && (
          <a
            href={workHref(currentId)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-deep-blue/30 px-4 py-2 text-sm text-deep-blue"
          >
            預覽作品 →
          </a>
        )}
        {!isNew && (
          <button
            type="button"
            disabled={saving !== null}
            onClick={() => void deleteWork()}
            className="ml-auto rounded-full border border-red-300 px-4 py-2 text-sm text-red-600 disabled:opacity-50"
          >
            {saving === "delete" ? "刪除中..." : "刪除作品"}
          </button>
        )}
      </div>
    </div>
  );
}
