"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { describeAdminError } from "@/lib/admin-error";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { useAdminQuery } from "@/lib/use-admin-query";
import { workHref } from "@/lib/urls";
import type { Category, ContentType, Work } from "@/types/database";

async function fetchWorksOverview() {
  const supabase = createClient();
  const [{ data, error }, { data: categoriesData }, { data: contentTypesData }] = await Promise.all([
    supabase.from("works").select("*").order("display_order"),
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("content_types").select("*").order("sort_order"),
  ]);
  if (error) throw error;
  return {
    works: (data ?? []) as Work[],
    categories: (categoriesData ?? []) as Category[],
    contentTypes: (contentTypesData ?? []) as ContentType[],
  };
}

const STATUS_LABEL: Record<string, string> = { draft: "草稿", published: "已發布" };
type SortKey = "updated_desc" | "date_desc" | "date_asc" | "ig_views_desc" | "yt_views_desc";

function formatDate(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("zh-TW");
}

export default function AdminWorksPage() {
  const { data, error, loading } = useAdminQuery(fetchWorksOverview);
  const [works, setWorks] = useState<Work[] | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [contentTypeFilter, setContentTypeFilter] = useState("all");
  const [clientFilter, setClientFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState<SortKey>("updated_desc");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  // 第一次讀到資料後複製一份到本地 state，之後的發布/取消發布/刪除直接改這份，
  // 不需要整頁重新從 Supabase 撈一次。
  useEffect(() => {
    if (data?.works && works === null) setWorks(data.works);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  const list = useMemo(() => works ?? data?.works ?? [], [works, data]);

  const categoryById = useMemo(() => new Map((data?.categories ?? []).map((c) => [c.id, c])), [data]);
  const contentTypeById = useMemo(() => new Map((data?.contentTypes ?? []).map((c) => [c.id, c])), [data]);
  const clientNames = useMemo(
    () => Array.from(new Set(list.map((w) => w.client_name).filter((n): n is string => Boolean(n)))).sort(),
    [list]
  );

  const filtered = useMemo(() => {
    const rows = list.filter((w) => {
      if (search.trim() && !w.title.toLowerCase().includes(search.trim().toLowerCase())) return false;
      if (categoryFilter !== "all" && w.category_id !== categoryFilter) return false;
      if (contentTypeFilter !== "all" && w.primary_content_type_id !== contentTypeFilter) return false;
      if (clientFilter !== "all" && w.client_name !== clientFilter) return false;
      if (statusFilter !== "all" && w.status !== statusFilter) return false;
      return true;
    });
    const sorted = [...rows];
    switch (sort) {
      case "updated_desc":
        sorted.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
        break;
      case "date_desc":
        sorted.sort((a, b) => new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime());
        break;
      case "date_asc":
        sorted.sort((a, b) => new Date(a.published_at ?? 0).getTime() - new Date(b.published_at ?? 0).getTime());
        break;
      case "ig_views_desc":
        sorted.sort((a, b) => (b.instagram_view_count ?? -1) - (a.instagram_view_count ?? -1));
        break;
      case "yt_views_desc":
        sorted.sort((a, b) => (b.youtube_view_count ?? -1) - (a.youtube_view_count ?? -1));
        break;
    }
    return sorted;
  }, [list, search, categoryFilter, contentTypeFilter, clientFilter, statusFilter, sort]);

  function updateLocal(id: string, patch: Partial<Work>) {
    setWorks((prev) => (prev ?? data?.works ?? []).map((w) => (w.id === id ? { ...w, ...patch } : w)));
  }

  function removeLocal(id: string) {
    setWorks((prev) => (prev ?? data?.works ?? []).filter((w) => w.id !== id));
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  async function togglePublish(work: Work) {
    setBusyId(work.id);
    setMessage(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const nextStatus = work.status === "published" ? "draft" : "published";
      const { error: updateError } = await supabase.from("works").update({ status: nextStatus }).eq("id", work.id);
      if (updateError) throw updateError;
      updateLocal(work.id, { status: nextStatus });
      setMessage({ type: "ok", text: `「${work.title}」已${nextStatus === "published" ? "發布" : "取消發布"}。` });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("發布狀態更新", e) });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteWork(work: Work) {
    const ok = window.confirm(`確定要刪除作品「${work.title}」嗎？這個動作無法復原。`);
    if (!ok) return;
    setBusyId(work.id);
    setMessage(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const { error: deleteError } = await supabase.from("works").delete().eq("id", work.id);
      if (deleteError) throw deleteError;
      removeLocal(work.id);
      setMessage({ type: "ok", text: `「${work.title}」已刪除。` });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("刪除作品", e) });
    } finally {
      setBusyId(null);
    }
  }

  async function batchPublish(targetStatus: "draft" | "published") {
    if (selected.size === 0) return;
    setBatchBusy(true);
    setMessage(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const ids = Array.from(selected);
      const { error: updateError } = await supabase.from("works").update({ status: targetStatus }).in("id", ids);
      if (updateError) throw updateError;
      setWorks((prev) =>
        (prev ?? data?.works ?? []).map((w) => (ids.includes(w.id) ? { ...w, status: targetStatus } : w))
      );
      setMessage({ type: "ok", text: `已將 ${ids.length} 支作品設為「${STATUS_LABEL[targetStatus]}」。` });
      setSelected(new Set());
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("批次發布狀態更新", e) });
    } finally {
      setBatchBusy(false);
    }
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-slate-500">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定。
      </div>
    );
  }

  const statusBadge = (w: Work) => (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
        w.status === "published" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
      }`}
    >
      {STATUS_LABEL[w.status] ?? w.status}
    </span>
  );

  const actionLinks = (w: Work) => (
    <div className="flex flex-wrap items-center gap-2 py-1">
      <Link href={`/admin/works/edit/?id=${w.id}`} className="font-mono text-xs text-[#182569] underline">
        編輯
      </Link>
      <a
        href={workHref(w.id)}
        target="_blank"
        rel="noopener noreferrer"
        className="font-mono text-xs text-slate-500 underline"
      >
        預覽
      </a>
      <button
        type="button"
        disabled={busyId === w.id}
        onClick={() => togglePublish(w)}
        className="font-mono text-xs text-slate-500 underline disabled:opacity-40"
      >
        {w.status === "published" ? "取消發布" : "發布"}
      </button>
      <button
        type="button"
        disabled={busyId === w.id}
        onClick={() => deleteWork(w)}
        className="font-mono text-xs text-red-600 underline disabled:opacity-40"
      >
        刪除
      </button>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#182569]">作品管理</h1>
        <Link
          href="/admin/works/edit/"
          className="rounded-full bg-[#182569] px-4 py-1.5 text-xs font-bold text-white hover:opacity-90"
        >
          ＋ 新增作品
        </Link>
      </div>

      {message && (
        <p className={`text-xs ${message.type === "ok" ? "text-green-700" : "text-red-600"}`}>{message.text}</p>
      )}
      {error && <p className="text-xs text-red-600">讀取失敗：{error}（請確認資料庫 migrations 是否已套用）</p>}

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜尋作品名稱"
          className="w-44 rounded border border-slate-200 px-2 py-1 text-sm"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded border border-slate-200 px-2 py-1 text-sm"
        >
          <option value="all">全部產業分類</option>
          {(data?.categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.display_name_short}
            </option>
          ))}
        </select>
        <select
          value={contentTypeFilter}
          onChange={(e) => setContentTypeFilter(e.target.value)}
          className="rounded border border-slate-200 px-2 py-1 text-sm"
        >
          <option value="all">全部內容類型</option>
          {(data?.contentTypes ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name_zh}
            </option>
          ))}
        </select>
        <select
          value={clientFilter}
          onChange={(e) => setClientFilter(e.target.value)}
          className="rounded border border-slate-200 px-2 py-1 text-sm"
        >
          <option value="all">全部業主</option>
          {clientNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded border border-slate-200 px-2 py-1 text-sm"
        >
          <option value="all">全部狀態</option>
          <option value="draft">草稿</option>
          <option value="published">已發布</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="rounded border border-slate-200 px-2 py-1 text-sm"
        >
          <option value="updated_desc">最新修改優先</option>
          <option value="date_desc">發布日期新到舊</option>
          <option value="date_asc">發布日期舊到新</option>
          <option value="ig_views_desc">IG觀看數高到低</option>
          <option value="yt_views_desc">YT觀看數高到低</option>
        </select>
        {selected.size > 0 && (
          <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1">
            <span className="text-xs text-slate-500">已選 {selected.size} 支</span>
            <button
              type="button"
              disabled={batchBusy}
              onClick={() => batchPublish("published")}
              className="rounded-full bg-[#182569] px-3 py-1 text-xs font-bold text-white disabled:opacity-50"
            >
              批次發布
            </button>
            <button
              type="button"
              disabled={batchBusy}
              onClick={() => batchPublish("draft")}
              className="rounded-full border border-slate-300 px-3 py-1 text-xs text-slate-600 disabled:opacity-50"
            >
              批次取消發布
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">讀取中...</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-slate-500">
          {list.length === 0 ? "目前資料庫裡還沒有作品資料。" : "沒有符合搜尋/篩選條件的作品。"}
        </p>
      ) : (
        <>
          {/* 桌機版：表格 */}
          <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-400">
                <tr>
                  <th className="w-8 py-2 pl-3"></th>
                  <th className="w-14">封面</th>
                  <th>標題</th>
                  <th>業主</th>
                  <th>產業</th>
                  <th>內容類型</th>
                  <th>IG瀏覽數</th>
                  <th>YT瀏覽數</th>
                  <th>歷史觀看</th>
                  <th>狀態</th>
                  <th>最新修改</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((w) => (
                  <tr key={w.id} className="border-t border-slate-100 align-middle">
                    <td className="py-2 pl-3">
                      <input type="checkbox" checked={selected.has(w.id)} onChange={() => toggleSelect(w.id)} />
                    </td>
                    <td>
                      {w.cover_image_url ? (
                        <div className="relative h-14 w-9 overflow-hidden rounded bg-slate-100">
                          <Image src={w.cover_image_url} alt={w.title} fill className="object-cover" />
                        </div>
                      ) : (
                        <div className="h-14 w-9 rounded bg-slate-100" />
                      )}
                    </td>
                    <td className="max-w-[200px] truncate pr-2">{w.title}</td>
                    <td>{w.client_name || "—"}</td>
                    <td>{w.category_id ? categoryById.get(w.category_id)?.display_name_short ?? "—" : "—"}</td>
                    <td>
                      {w.primary_content_type_id
                        ? contentTypeById.get(w.primary_content_type_id)?.name_zh ?? "—"
                        : "—"}
                    </td>
                    <td>{w.instagram_view_count?.toLocaleString() ?? "—"}</td>
                    <td>{w.youtube_view_count?.toLocaleString() ?? "—"}</td>
                    <td>{w.manual_historical_view_count?.toLocaleString() ?? "—"}</td>
                    <td>{statusBadge(w)}</td>
                    <td className="whitespace-nowrap text-xs text-slate-400">{formatDate(w.updated_at)}</td>
                    <td>{actionLinks(w)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 手機版：卡片清單，不會有橫向捲軸 */}
          <div className="space-y-3 md:hidden">
            {filtered.map((w) => (
              <div key={w.id} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3">
                <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded bg-slate-100">
                  {w.cover_image_url && <Image src={w.cover_image_url} alt={w.title} fill className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-bold text-slate-800">{w.title}</p>
                    {statusBadge(w)}
                  </div>
                  <p className="text-xs text-slate-500">
                    {w.client_name || "—"} ・
                    {w.category_id ? categoryById.get(w.category_id)?.display_name_short ?? "—" : "—"}
                  </p>
                  <p className="text-xs text-slate-400">
                    IG {w.instagram_view_count?.toLocaleString() ?? "—"} ・YT{" "}
                    {w.youtube_view_count?.toLocaleString() ?? "—"} ・修改於 {formatDate(w.updated_at)}
                  </p>
                  {actionLinks(w)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
