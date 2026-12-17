"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { describeAdminError } from "@/lib/admin-error";
import { resizeImageForUpload } from "@/lib/image-resize";
import { formatSessionDate, formatSessionTimeRange } from "@/lib/format";
import type { Course, CourseSession, EnrollmentStatus } from "@/types/database";

function storagePathFromUrl(url: string | null): string | null {
  if (!url) return null;
  const marker = "/storage/v1/object/public/media/";
  const idx = url.indexOf(marker);
  return idx === -1 ? null : url.slice(idx + marker.length);
}

function emptyCourse(): Omit<Course, "id" | "created_at" | "updated_at"> {
  return {
    name: "",
    subtitle: null,
    description: null,
    cover_image_url: null,
    price_label: null,
    signup_url: "https://dohuidiary.pocketsite.app/",
    enrollment_status: "open",
    sort_order: 0,
    status: "draft",
  };
}

function tempKey() {
  return `tmp-${Math.random().toString(36).slice(2)}`;
}

type SessionRow = Omit<CourseSession, "id" | "created_at" | "updated_at"> & {
  id: string;
  created_at?: string;
  updated_at?: string;
  _isNew?: boolean;
};

function emptySessionRow(courseId: string): SessionRow {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: tempKey(),
    course_id: courseId,
    session_date: today,
    start_time: "13:00",
    end_time: "17:00",
    city: "",
    venue_name: "",
    venue_address: "",
    enrollment_status: "open",
    is_public: true,
    _isNew: true,
  };
}

const ENROLLMENT_OPTIONS: { value: EnrollmentStatus; label: string }[] = [
  { value: "open", label: "招生中" },
  { value: "full", label: "已額滿" },
  { value: "closed", label: "已結束" },
];

const inputClass = "w-full rounded border border-deep-blue/20 px-3 py-1.5 text-sm";

/**
 * 課程新增／編輯表單——課程本身的欄位＋底下可以有多個開課場次的子編輯器。
 * 場次不開放手動排序：固定依「開課日期」由近到遠排列（前台顯示時再次確認同一邏輯），
 * 比照 content-type-editor.tsx 的「每一列獨立儲存／刪除」模式，但拿掉上下移動按鈕。
 */
export function CourseForm({
  initialCourse,
  initialSessions,
}: {
  initialCourse: Course | null;
  initialSessions: CourseSession[];
}) {
  const router = useRouter();
  const [currentId, setCurrentId] = useState<string | null>(initialCourse?.id ?? null);
  const [form, setForm] = useState<Omit<Course, "id" | "created_at" | "updated_at">>(initialCourse ?? emptyCourse());
  const [sessions, setSessions] = useState<SessionRow[]>(initialSessions);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [sessionSaving, setSessionSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [sessionMessage, setSessionMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const isNew = currentId === null;

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleCoverUpload(file: File) {
    setUploading(true);
    setMessage(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const uploadFile = await resizeImageForUpload(file);
      const ext = uploadFile.name.split(".").pop() ?? "jpg";
      const path = `courses/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("media").upload(path, uploadFile, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: publicUrlData } = supabase.storage.from("media").getPublicUrl(path);
      const oldPath = storagePathFromUrl(form.cover_image_url);
      update("cover_image_url", publicUrlData.publicUrl as string);
      if (oldPath) await supabase.storage.from("media").remove([oldPath]);
      setMessage({ type: "ok", text: "照片已上傳，記得按「儲存」才會真正套用。" });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("課程照片上傳", e) });
    } finally {
      setUploading(false);
    }
  }

  async function removeCover() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase: any = createClient();
    const oldPath = storagePathFromUrl(form.cover_image_url);
    update("cover_image_url", null);
    if (oldPath) await supabase.storage.from("media").remove([oldPath]);
  }

  async function save() {
    if (saving !== null) return;
    if (!form.name.trim()) {
      setMessage({ type: "error", text: "儲存失敗：請先填寫課程名稱。" });
      return;
    }
    if (!form.signup_url.trim()) {
      setMessage({ type: "error", text: "儲存失敗：請先填寫課程報名網址。" });
      return;
    }
    setSaving("save");
    setMessage(null);
    const actionLabel = isNew ? "新增課程" : "儲存課程";
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      if (isNew) {
        const { data, error } = await supabase.from("courses").insert(form).select("id").single();
        if (error) throw error;
        const newId = data.id as string;
        setCurrentId(newId);
        setMessage({ type: "ok", text: "課程已新增，現在可以繼續新增開課場次。" });
        router.replace(`/admin/courses/edit/?id=${newId}`);
      } else {
        const { error } = await supabase.from("courses").update(form).eq("id", currentId);
        if (error) throw error;
        setMessage({ type: "ok", text: "課程已儲存。" });
      }
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError(actionLabel, e) });
    } finally {
      setSaving(null);
    }
  }

  async function deleteCourse() {
    if (!currentId || saving !== null) return;
    const ok = window.confirm(`確定要刪除課程「${form.name}」嗎？底下的開課場次會一併刪除，這個動作無法復原。`);
    if (!ok) return;
    setSaving("delete");
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const { error } = await supabase.from("courses").delete().eq("id", currentId);
      if (error) throw error;
      router.push("/admin/courses/");
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("刪除課程", e) });
      setSaving(null);
    }
  }

  function updateSession(id: string, patch: Partial<SessionRow>) {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function addSessionRow() {
    if (!currentId) return;
    setSessions((prev) => [...prev, emptySessionRow(currentId)]);
  }

  async function saveSession(row: SessionRow) {
    if (!row.city.trim()) {
      setSessionMessage({ type: "error", text: "儲存場次失敗：請先填寫城市。" });
      return;
    }
    if (!row.session_date) {
      setSessionMessage({ type: "error", text: "儲存場次失敗：請先選擇開課日期。" });
      return;
    }
    setSessionSaving(row.id);
    setSessionMessage(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const payload = {
        course_id: row.course_id,
        session_date: row.session_date,
        start_time: row.start_time,
        end_time: row.end_time,
        city: row.city,
        venue_name: row.venue_name || null,
        venue_address: row.venue_address || null,
        enrollment_status: row.enrollment_status,
        is_public: row.is_public,
      };
      if (row._isNew) {
        const { data, error } = await supabase.from("course_sessions").insert(payload).select().single();
        if (error) throw error;
        setSessions((prev) => prev.map((s) => (s.id === row.id ? { ...(data as CourseSession) } : s)));
      } else {
        const { error } = await supabase.from("course_sessions").update(payload).eq("id", row.id);
        if (error) throw error;
      }
      setSessionMessage({ type: "ok", text: "場次已儲存。" });
    } catch (e) {
      setSessionMessage({ type: "error", text: describeAdminError("儲存開課場次", e) });
    } finally {
      setSessionSaving(null);
    }
  }

  async function deleteSession(row: SessionRow) {
    if (!row._isNew) {
      const ok = window.confirm("確定要刪除這個開課場次嗎？這個動作無法復原。");
      if (!ok) return;
    }
    setSessionSaving(row.id);
    try {
      if (!row._isNew) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const supabase: any = createClient();
        const { error } = await supabase.from("course_sessions").delete().eq("id", row.id);
        if (error) throw error;
      }
      setSessions((prev) => prev.filter((s) => s.id !== row.id));
      setSessionMessage({ type: "ok", text: "場次已刪除。" });
    } catch (e) {
      setSessionMessage({ type: "error", text: describeAdminError("刪除開課場次", e) });
    } finally {
      setSessionSaving(null);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-deep-blue">{isNew ? "新增課程" : `編輯課程：${initialCourse?.name}`}</h1>
        <Link href="/admin/courses/" className="text-xs text-deep-blue/50 underline">
          ← 回課程列表
        </Link>
      </div>

      {message && <p className={`text-sm ${message.type === "ok" ? "text-green-700" : "text-red-600"}`}>{message.text}</p>}

      {/* 課程照片 */}
      <section className="space-y-2 rounded-xl border border-deep-blue/10 bg-white p-4">
        <h2 className="text-sm font-bold text-deep-blue">課程照片（選填）</h2>
        <div className="flex items-start gap-4">
          <div className="relative h-32 w-48 shrink-0 overflow-hidden rounded bg-ice-blue/30">
            {form.cover_image_url && <Image src={form.cover_image_url} alt="課程照片預覽" fill className="object-cover" />}
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex flex-wrap gap-2">
              <label className="inline-block cursor-pointer rounded border border-deep-blue/20 px-3 py-1.5 text-deep-blue hover:bg-ice-blue/40">
                {uploading ? "上傳中..." : "上傳／更換照片（JPG/PNG/WebP）"}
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
              {form.cover_image_url && (
                <button
                  type="button"
                  onClick={() => void removeCover()}
                  className="rounded border border-red-200 px-3 py-1.5 text-red-600 hover:bg-red-50"
                >
                  移除照片
                </button>
              )}
            </div>
            <p className="text-deep-blue/40">建議使用課程照片、招生海報或實際授課照片，會自動保持原始比例，不會被拉伸或裁切。</p>
          </div>
        </div>
      </section>

      {/* 基本資料 */}
      <section className="space-y-3 rounded-xl border border-deep-blue/10 bg-white p-4">
        <h2 className="text-sm font-bold text-deep-blue">課程資訊</h2>
        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">課程名稱 *</span>
          <input value={form.name} onChange={(e) => update("name", e.target.value)} className={inputClass} />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">課程副標題</span>
          <input
            value={form.subtitle ?? ""}
            onChange={(e) => update("subtitle", e.target.value || null)}
            className={inputClass}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">課程簡介（顯示在副標題下方，選填）</span>
          <textarea
            value={form.description ?? ""}
            onChange={(e) => update("description", e.target.value || null)}
            rows={2}
            className={inputClass}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">課程費用（選填，自由文字，例如「NT$2,499」或「零基礎適用｜NT$2,499」）</span>
          <input
            value={form.price_label ?? ""}
            onChange={(e) => update("price_label", e.target.value || null)}
            className={inputClass}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">課程報名網址 *</span>
          <input
            value={form.signup_url}
            onChange={(e) => update("signup_url", e.target.value)}
            className={inputClass}
          />
          <span className="block text-[11px] text-deep-blue/40">「課程資訊與報名 →」按鈕點擊後開啟的網址，預設為課程網站首頁。</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">招生狀態（整體，對應卡片上方的標示）</span>
            <select
              value={form.enrollment_status}
              onChange={(e) => update("enrollment_status", e.target.value as EnrollmentStatus)}
              className={inputClass}
            >
              {ENROLLMENT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-deep-blue/60">排序（數字越小越前面）</span>
            <input
              type="number"
              value={form.sort_order}
              onChange={(e) => update("sort_order", Number(e.target.value) || 0)}
              className={inputClass}
            />
          </label>
        </div>
        <label className="block space-y-1">
          <span className="text-xs text-deep-blue/60">狀態</span>
          <select
            value={form.status}
            onChange={(e) => update("status", e.target.value as Course["status"])}
            className={inputClass}
          >
            <option value="draft">草稿（前台不顯示）</option>
            <option value="published">公開（前台顯示）</option>
            <option value="hidden">隱藏（前台不顯示，保留資料）</option>
          </select>
        </label>
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={saving !== null}
          onClick={() => void save()}
          className="rounded-full bg-deep-blue px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
        >
          {saving === "save" ? "儲存中..." : isNew ? "新增課程" : "儲存課程"}
        </button>
        {!isNew && (
          <button
            type="button"
            disabled={saving !== null}
            onClick={() => void deleteCourse()}
            className="rounded-full border border-red-300 px-4 py-2 text-sm text-red-600 disabled:opacity-50"
          >
            {saving === "delete" ? "刪除中..." : "刪除課程"}
          </button>
        )}
      </div>

      {/* 開課場次 */}
      <section className="space-y-3 rounded-xl border border-deep-blue/10 bg-white p-4">
        <h2 className="text-sm font-bold text-deep-blue">開課場次</h2>
        {isNew ? (
          <p className="text-xs text-deep-blue/40">請先新增課程（上方按「新增課程」），儲存後才能繼續新增開課場次。</p>
        ) : (
          <>
            <p className="text-xs text-deep-blue/50">
              場次固定依「開課日期」由近到遠排列，不開放手動排序；前台只顯示今天（台灣時間）以後、且「公開」的場次。
            </p>
            {sessionMessage && (
              <p className={`text-xs ${sessionMessage.type === "ok" ? "text-green-700" : "text-red-600"}`}>
                {sessionMessage.text}
              </p>
            )}
            <div className="space-y-2">
              {sessions.map((row) => (
                <div key={row.id} className="space-y-2 rounded border border-deep-blue/10 p-3">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <label className="block space-y-0.5">
                      <span className="text-[11px] text-deep-blue/50">開課日期</span>
                      <input
                        type="date"
                        value={row.session_date}
                        onChange={(e) => updateSession(row.id, { session_date: e.target.value })}
                        className="w-full rounded border border-deep-blue/20 px-2 py-1 text-xs"
                      />
                    </label>
                    <label className="block space-y-0.5">
                      <span className="text-[11px] text-deep-blue/50">開始時間</span>
                      <input
                        type="time"
                        value={row.start_time.slice(0, 5)}
                        onChange={(e) => updateSession(row.id, { start_time: e.target.value })}
                        className="w-full rounded border border-deep-blue/20 px-2 py-1 text-xs"
                      />
                    </label>
                    <label className="block space-y-0.5">
                      <span className="text-[11px] text-deep-blue/50">結束時間</span>
                      <input
                        type="time"
                        value={row.end_time.slice(0, 5)}
                        onChange={(e) => updateSession(row.id, { end_time: e.target.value })}
                        className="w-full rounded border border-deep-blue/20 px-2 py-1 text-xs"
                      />
                    </label>
                    <label className="block space-y-0.5">
                      <span className="text-[11px] text-deep-blue/50">城市</span>
                      <input
                        value={row.city}
                        onChange={(e) => updateSession(row.id, { city: e.target.value })}
                        placeholder="例如：台北"
                        className="w-full rounded border border-deep-blue/20 px-2 py-1 text-xs"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <label className="block space-y-0.5">
                      <span className="text-[11px] text-deep-blue/50">場地名稱（留空則前台顯示「場地待公布」）</span>
                      <input
                        value={row.venue_name ?? ""}
                        onChange={(e) => updateSession(row.id, { venue_name: e.target.value })}
                        placeholder="例如：行天宮站附近"
                        className="w-full rounded border border-deep-blue/20 px-2 py-1 text-xs"
                      />
                    </label>
                    <label className="block space-y-0.5">
                      <span className="text-[11px] text-deep-blue/50">場地地址或交通資訊（選填）</span>
                      <input
                        value={row.venue_address ?? ""}
                        onChange={(e) => updateSession(row.id, { venue_address: e.target.value })}
                        className="w-full rounded border border-deep-blue/20 px-2 py-1 text-xs"
                      />
                    </label>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-1 text-xs text-deep-blue/60">
                      招生狀態
                      <select
                        value={row.enrollment_status}
                        onChange={(e) => updateSession(row.id, { enrollment_status: e.target.value as EnrollmentStatus })}
                        className="rounded border border-deep-blue/20 px-2 py-1 text-xs"
                      >
                        {ENROLLMENT_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex items-center gap-1 text-xs text-deep-blue/60">
                      <input
                        type="checkbox"
                        checked={row.is_public}
                        onChange={(e) => updateSession(row.id, { is_public: e.target.checked })}
                      />
                      公開
                    </label>
                    <span className="text-[11px] text-deep-blue/30">
                      預覽：{formatSessionDate(row.session_date)} {formatSessionTimeRange(row.start_time, row.end_time)}
                    </span>
                    <div className="ml-auto flex gap-2">
                      <button
                        type="button"
                        disabled={sessionSaving === row.id}
                        onClick={() => void saveSession(row)}
                        className="rounded bg-deep-blue px-3 py-1 text-xs font-bold text-white disabled:opacity-50"
                      >
                        儲存
                      </button>
                      <button
                        type="button"
                        disabled={sessionSaving === row.id}
                        onClick={() => void deleteSession(row)}
                        className="rounded border border-red-300 px-3 py-1 text-xs text-red-600 disabled:opacity-50"
                      >
                        刪除
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addSessionRow}
              className="rounded-full border-2 border-deep-blue px-4 py-1.5 text-xs font-bold text-deep-blue hover:bg-ice-blue/40"
            >
              ＋新增開課場次
            </button>
          </>
        )}
      </section>
    </div>
  );
}
