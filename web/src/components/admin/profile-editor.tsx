"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { describeAdminError } from "@/lib/admin-error";
import { resizeImageForUpload } from "@/lib/image-resize";
import { PROFILE_ID } from "@/lib/profile-constants";
import { AboutMeSection } from "@/components/about/about-me-section";
import { AwardsEditor } from "@/components/admin/awards-editor";
import { ServicesEditor } from "@/components/admin/services-editor";
import type { ContentStatus, ProfileAward, ProfileCase, ProfileExperience, ProfileService, SiteProfile } from "@/types/database";

type EditableCase = { key: string; label: string };
type EditableExperience = { key: string; content: string };

let tempKeySeq = 0;
function tempKey() {
  return `new-${Date.now()}-${tempKeySeq++}`;
}

function emptyProfile(): SiteProfile {
  const now = new Date().toISOString();
  return {
    id: PROFILE_ID,
    name_zh: "",
    name_en: "",
    title_primary: "",
    subtitle: null,
    bio_paragraphs: [],
    current_role_text: null,
    avatar_url: null,
    status: "draft",
    created_at: now,
    updated_at: now,
  };
}

/** 從 Supabase Storage 公開網址解析出儲存桶內的路徑，給刪除舊圖片用；不是 Storage 網址就回傳 null（例如本機備援圖片路徑）。 */
function storagePathFromUrl(url: string | null): string | null {
  if (!url) return null;
  const marker = "/storage/v1/object/public/media/";
  const i = url.indexOf(marker);
  return i === -1 ? null : url.slice(i + marker.length);
}

export function ProfileEditor({
  initialProfile,
  initialCases,
  initialExperience,
  initialAwards,
  initialServices,
}: {
  initialProfile: SiteProfile | null;
  initialCases: ProfileCase[];
  initialExperience: ProfileExperience[];
  initialAwards: ProfileAward[];
  initialServices: ProfileService[];
}) {
  const [profile, setProfile] = useState<SiteProfile>(initialProfile ?? emptyProfile());
  const [cases, setCases] = useState<EditableCase[]>(
    initialCases.map((c) => ({ key: c.id, label: c.label }))
  );
  const [experience, setExperience] = useState<EditableExperience[]>(
    initialExperience.map((e) => ({ key: e.id, content: e.content }))
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function update<K extends keyof SiteProfile>(key: K, value: SiteProfile[K]) {
    setProfile((p) => ({ ...p, [key]: value }));
  }

  function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
    const target = index + direction;
    if (target < 0 || target >= list.length) return list;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  }

  async function handleAvatarUpload(file: File) {
    setMessage(null);
    setUploading(true);
    try {
      const supabase = createClient();
      const oldPath = storagePathFromUrl(profile.avatar_url);
      const uploadFile = await resizeImageForUpload(file);
      const ext = uploadFile.name.split(".").pop() || "png";
      const path = `avatar/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("media").upload(path, uploadFile, { upsert: true });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("media").getPublicUrl(path);
      update("avatar_url", data.publicUrl);
      if (oldPath) await supabase.storage.from("media").remove([oldPath]);
      setMessage({ type: "success", text: "圖片已上傳，記得按下方「儲存草稿」或「發布」才會真正儲存。" });
    } catch (err) {
      setMessage({ type: "error", text: describeAdminError("頭像上傳", err) });
    } finally {
      setUploading(false);
    }
  }

  async function handleAvatarDelete() {
    setMessage(null);
    const oldPath = storagePathFromUrl(profile.avatar_url);
    if (oldPath) {
      const supabase = createClient();
      await supabase.storage.from("media").remove([oldPath]);
    }
    update("avatar_url", null);
  }

  async function handleSave(status: ContentStatus) {
    setMessage(null);
    setSaving(true);
    try {
      // 這個簡化版 Database 型別（見 types/database.ts 開頭說明）在 insert/upsert
      // 這類寫入操作上，Supabase-js 的泛型型別推論會出錯（推成 never），
      // 跟實際執行結果無關，純粹是手寫型別定義的已知限制，這裡用 any 繞過。
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();

      const { error: profileError } = await supabase.from("site_profile").upsert({
        id: PROFILE_ID,
        name_zh: profile.name_zh,
        name_en: profile.name_en,
        title_primary: profile.title_primary,
        subtitle: profile.subtitle || null,
        bio_paragraphs: profile.bio_paragraphs.filter((p) => p.trim() !== ""),
        current_role_text: profile.current_role_text || null,
        avatar_url: profile.avatar_url,
        status,
      });
      if (profileError) throw profileError;

      // 案例／經歷用「整批刪除再整批新增」的方式處理新增/編輯/刪除/排序，
      // 對這種筆數很少（幾筆到十幾筆）的清單來說最單純可靠，不需要額外比對差異。
      const { error: deleteCasesError } = await supabase
        .from("profile_cases")
        .delete()
        .eq("profile_id", PROFILE_ID);
      if (deleteCasesError) throw deleteCasesError;
      const casesToInsert = cases
        .map((c) => c.label.trim())
        .filter((label) => label !== "")
        .map((label, i) => ({ profile_id: PROFILE_ID, label, sort_order: i }));
      if (casesToInsert.length > 0) {
        const { error } = await supabase.from("profile_cases").insert(casesToInsert);
        if (error) throw error;
      }

      const { error: deleteExpError } = await supabase
        .from("profile_experience")
        .delete()
        .eq("profile_id", PROFILE_ID);
      if (deleteExpError) throw deleteExpError;
      const experienceToInsert = experience
        .map((e) => e.content.trim())
        .filter((content) => content !== "")
        .map((content, i) => ({ profile_id: PROFILE_ID, content, sort_order: i }));
      if (experienceToInsert.length > 0) {
        const { error } = await supabase.from("profile_experience").insert(experienceToInsert);
        if (error) throw error;
      }

      update("status", status);
      setMessage({
        type: "success",
        text: status === "published" ? "已正式發布，首頁與關於我頁面會立刻更新。" : "草稿已儲存（訪客看不到，只有登入的您看得到）。",
      });
    } catch (err) {
      setMessage({ type: "error", text: describeAdminError("儲存個人品牌資料", err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-deep-blue">個人品牌管理／ABOUT ME</h1>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              profile.status === "published" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
            }`}
          >
            {profile.status === "published" ? "已發布" : "草稿"}
          </span>
        </div>

        {message && (
          <p
            className={`rounded-lg px-3 py-2 text-sm ${
              message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
            }`}
          >
            {message.text}
          </p>
        )}

        {/* 虛擬人物圖片 */}
        <section className="space-y-2 rounded-xl border border-deep-blue/10 bg-white p-4">
          <h2 className="text-sm font-bold text-deep-blue">虛擬人物圖片</h2>
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt="目前的虛擬人物圖片" className="h-24 w-auto object-contain" />
          ) : (
            <p className="text-xs text-deep-blue/40">尚未設定圖片</p>
          )}
          <div className="flex gap-2">
            <label className="cursor-pointer rounded-lg border border-deep-blue/20 px-3 py-1.5 text-xs font-semibold text-deep-blue hover:bg-ice-blue/40">
              {uploading ? "上傳中..." : "上傳／更換圖片"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleAvatarUpload(file);
                  e.target.value = "";
                }}
              />
            </label>
            {profile.avatar_url && (
              <button
                type="button"
                onClick={() => void handleAvatarDelete()}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                刪除圖片
              </button>
            )}
          </div>
        </section>

        {/* 姓名／定位 */}
        <section className="space-y-3 rounded-xl border border-deep-blue/10 bg-white p-4">
          <h2 className="text-sm font-bold text-deep-blue">姓名與定位</h2>
          <Field label="中文姓名">
            <input
              value={profile.name_zh}
              onChange={(e) => update("name_zh", e.target.value)}
              className="w-full rounded-lg border border-deep-blue/20 px-3 py-1.5 text-sm"
            />
          </Field>
          <Field label="英文／品牌名">
            <input
              value={profile.name_en}
              onChange={(e) => update("name_en", e.target.value)}
              className="w-full rounded-lg border border-deep-blue/20 px-3 py-1.5 text-sm"
            />
          </Field>
          <Field label="專業定位">
            <input
              value={profile.title_primary}
              onChange={(e) => update("title_primary", e.target.value)}
              className="w-full rounded-lg border border-deep-blue/20 px-3 py-1.5 text-sm"
            />
          </Field>
          <Field label="副標題（選填）">
            <input
              value={profile.subtitle ?? ""}
              onChange={(e) => update("subtitle", e.target.value || null)}
              className="w-full rounded-lg border border-deep-blue/20 px-3 py-1.5 text-sm"
            />
          </Field>
        </section>

        {/* 個人簡介 */}
        <section className="space-y-2 rounded-xl border border-deep-blue/10 bg-white p-4">
          <h2 className="text-sm font-bold text-deep-blue">個人簡介（可多段）</h2>
          {profile.bio_paragraphs.map((para, i) => (
            <div key={i} className="flex gap-2">
              <textarea
                value={para}
                onChange={(e) => {
                  const next = [...profile.bio_paragraphs];
                  next[i] = e.target.value;
                  update("bio_paragraphs", next);
                }}
                rows={3}
                className="w-full rounded-lg border border-deep-blue/20 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => update("bio_paragraphs", profile.bio_paragraphs.filter((_, idx) => idx !== i))}
                className="shrink-0 self-start rounded-lg border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
              >
                刪除
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => update("bio_paragraphs", [...profile.bio_paragraphs, ""])}
            className="rounded-lg border border-deep-blue/20 px-3 py-1 text-xs font-semibold text-deep-blue hover:bg-ice-blue/40"
          >
            ＋新增一段
          </button>
          <p className="text-xs text-deep-blue/40">
            要放超連結的話，用「[連結文字](網址)」這種寫法，例如：
            [《加個零社群觀察》](https://www.instagram.com/dohui_diary/)
          </p>
        </section>

        {/* 目前職務 */}
        <section className="space-y-2 rounded-xl border border-deep-blue/10 bg-white p-4">
          <h2 className="text-sm font-bold text-deep-blue">目前職務及合作對象</h2>
          <textarea
            value={profile.current_role_text ?? ""}
            onChange={(e) => update("current_role_text", e.target.value || null)}
            rows={3}
            className="w-full rounded-lg border border-deep-blue/20 px-3 py-1.5 text-sm"
          />
          <p className="text-xs text-deep-blue/40">
            要放超連結的話，用「[連結文字](網址)」這種寫法，例如：
            [《大誌》The Big Issue Taiwan](https://medium.com/thebigissue)
          </p>
        </section>

        {/* 代表合作案例 */}
        <ListEditor
          title="代表合作案例"
          items={cases}
          getText={(c) => c.label}
          placeholder="例如：苗博雅、《夜市王》"
          onChange={setCases}
          hint="若名稱跟某位業主的作品頁完全相同（去掉書名號後），前台會自動顯示成可點擊的連結。"
          newItem={(label) => ({ key: tempKey(), label })}
          setText={(item, label) => ({ ...item, label })}
          moveItem={moveItem}
        />

        {/* 過往經歷 */}
        <ListEditor
          title="過往經歷"
          items={experience}
          getText={(e) => e.content}
          placeholder="例如：民視助理記者"
          onChange={setExperience}
          newItem={(content) => ({ key: tempKey(), content })}
          setText={(item, content) => ({ ...item, content })}
          moveItem={moveItem}
        />

        {/* 獲獎紀錄——逐列獨立儲存，不綁在下方的「儲存草稿／發布」按鈕上 */}
        <AwardsEditor initialAwards={initialAwards} />

        {/* 首頁主視覺下方的服務項目標籤——逐列獨立儲存，同樣不綁在下方按鈕上 */}
        <ServicesEditor initialServices={initialServices} />

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave("draft")}
            className="rounded-lg border border-deep-blue/20 px-4 py-2 text-sm font-semibold text-deep-blue hover:bg-ice-blue/40 disabled:opacity-50"
          >
            儲存草稿
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave("published")}
            className="rounded-lg bg-deep-blue px-4 py-2 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"
          >
            正式發布
          </button>
        </div>
      </div>

      {/* 預覽：跟首頁／關於我頁面完全同一份元件，即時反映目前編輯中的內容 */}
      <div className="space-y-2">
        <h2 className="text-sm font-bold text-deep-blue">預覽（即時，跟前台顯示效果一致）</h2>
        <AboutMeSection profile={profile} />
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs text-deep-blue/50">{label}</span>
      {children}
    </label>
  );
}

function ListEditor<T extends { key: string }>({
  title,
  items,
  getText,
  placeholder,
  onChange,
  hint,
  newItem,
  setText,
  moveItem,
}: {
  title: string;
  items: T[];
  getText: (item: T) => string;
  placeholder: string;
  onChange: (items: T[]) => void;
  hint?: string;
  newItem: (text: string) => T;
  setText: (item: T, text: string) => T;
  moveItem: <U>(list: U[], index: number, direction: -1 | 1) => U[];
}) {
  return (
    <section className="space-y-2 rounded-xl border border-deep-blue/10 bg-white p-4">
      <h2 className="text-sm font-bold text-deep-blue">{title}</h2>
      {hint && <p className="text-xs text-deep-blue/40">{hint}</p>}
      {items.map((item, i) => (
        <div key={item.key} className="flex items-center gap-1.5">
          <input
            value={getText(item)}
            placeholder={placeholder}
            onChange={(e) => {
              const next = [...items];
              next[i] = setText(item, e.target.value);
              onChange(next);
            }}
            className="w-full rounded-lg border border-deep-blue/20 px-3 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={() => onChange(moveItem(items, i, -1))}
            disabled={i === 0}
            className="rounded px-1.5 py-1 text-xs text-deep-blue/50 hover:bg-ice-blue/40 disabled:opacity-30"
            aria-label="上移"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => onChange(moveItem(items, i, 1))}
            disabled={i === items.length - 1}
            className="rounded px-1.5 py-1 text-xs text-deep-blue/50 hover:bg-ice-blue/40 disabled:opacity-30"
            aria-label="下移"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={() => onChange(items.filter((_, idx) => idx !== i))}
            className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
          >
            刪除
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, newItem("")])}
        className="rounded-lg border border-deep-blue/20 px-3 py-1 text-xs font-semibold text-deep-blue hover:bg-ice-blue/40"
      >
        ＋新增
      </button>
    </section>
  );
}
