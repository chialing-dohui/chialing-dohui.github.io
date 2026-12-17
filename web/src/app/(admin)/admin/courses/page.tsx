"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { describeAdminError } from "@/lib/admin-error";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { useAdminQuery } from "@/lib/use-admin-query";
import type { Course } from "@/types/database";

async function fetchCourses() {
  const supabase = createClient();
  const { data, error } = await supabase.from("courses").select("*").order("sort_order");
  if (error) throw error;
  return (data ?? []) as Course[];
}

const STATUS_LABEL: Record<string, string> = { draft: "草稿", published: "公開", hidden: "隱藏" };
const STATUS_BADGE_CLASS: Record<string, string> = {
  draft: "bg-amber-100 text-amber-700",
  published: "bg-green-100 text-green-700",
  hidden: "bg-slate-200 text-slate-600",
};
const ENROLLMENT_LABEL: Record<string, string> = { open: "現正開課中", full: "名額已滿", closed: "開課資訊整理中" };

export default function AdminCoursesPage() {
  const { data, error, loading } = useAdminQuery(fetchCourses);
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (data && courses === null) setCourses(data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  const list = useMemo(() => courses ?? data ?? [], [courses, data]);

  function updateLocal(id: string, patch: Partial<Course>) {
    setCourses((prev) => (prev ?? data ?? []).map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  function removeLocal(id: string) {
    setCourses((prev) => (prev ?? data ?? []).filter((c) => c.id !== id));
  }

  async function setStatus(course: Course, status: Course["status"]) {
    setBusyId(course.id);
    setMessage(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const { error: updateError } = await supabase.from("courses").update({ status }).eq("id", course.id);
      if (updateError) throw updateError;
      updateLocal(course.id, { status });
      setMessage({ type: "ok", text: `「${course.name}」已設為「${STATUS_LABEL[status]}」。` });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("更新課程狀態", e) });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteCourse(course: Course) {
    const ok = window.confirm(`確定要刪除課程「${course.name}」嗎？底下的開課場次會一併刪除，這個動作無法復原。`);
    if (!ok) return;
    setBusyId(course.id);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const { error: deleteError } = await supabase.from("courses").delete().eq("id", course.id);
      if (deleteError) throw deleteError;
      removeLocal(course.id);
      setMessage({ type: "ok", text: `「${course.name}」已刪除。` });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("刪除課程", e) });
    } finally {
      setBusyId(null);
    }
  }

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-slate-500">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定。
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#182569]">課程與講座管理</h1>
        <Link
          href="/admin/courses/edit/"
          className="rounded-full bg-[#182569] px-4 py-1.5 text-xs font-bold text-white hover:opacity-90"
        >
          ＋ 新增課程
        </Link>
      </div>

      {message && <p className={`text-xs ${message.type === "ok" ? "text-green-700" : "text-red-600"}`}>{message.text}</p>}
      {error && <p className="text-xs text-red-600">讀取失敗：{error}（請確認 0014_courses migration 是否已套用）</p>}

      {loading ? (
        <p className="text-sm text-slate-400">讀取中...</p>
      ) : list.length === 0 ? (
        <p className="text-sm text-slate-500">目前還沒有課程資料。</p>
      ) : (
        <div className="space-y-3">
          {list.map((c) => (
            <div key={c.id} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded bg-slate-100">
                {c.cover_image_url && <Image src={c.cover_image_url} alt={c.name} fill className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-slate-800">{c.name}</p>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_BADGE_CLASS[c.status]}`}>
                    {STATUS_LABEL[c.status]}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                    {ENROLLMENT_LABEL[c.enrollment_status]}
                  </span>
                </div>
                {c.subtitle && <p className="text-xs text-slate-500">{c.subtitle}</p>}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Link href={`/admin/courses/edit/?id=${c.id}`} className="font-mono text-xs text-[#182569] underline">
                    編輯（含開課場次）
                  </Link>
                  {c.status !== "published" && (
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => void setStatus(c, "published")}
                      className="font-mono text-xs text-slate-500 underline disabled:opacity-40"
                    >
                      公開
                    </button>
                  )}
                  {c.status === "published" && (
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => void setStatus(c, "hidden")}
                      className="font-mono text-xs text-slate-500 underline disabled:opacity-40"
                    >
                      隱藏
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => void deleteCourse(c)}
                    className="font-mono text-xs text-red-600 underline disabled:opacity-40"
                  >
                    刪除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
