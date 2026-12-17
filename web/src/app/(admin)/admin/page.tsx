"use client";

import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { useAdminQuery } from "@/lib/use-admin-query";
import type { Work } from "@/types/database";

async function fetchOverview() {
  const supabase = createClient();
  const [
    { count: totalCount },
    { count: publishedCount },
    { count: draftCount },
    { data: worksForClients },
    { data: recentWorks },
  ] = await Promise.all([
    supabase.from("works").select("*", { count: "exact", head: true }),
    supabase.from("works").select("*", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("works").select("*", { count: "exact", head: true }).eq("status", "draft"),
    supabase.from("works").select("client_name"),
    supabase.from("works").select("*").order("updated_at", { ascending: false }).limit(5),
  ]);

  const clientNames = new Set(
    ((worksForClients ?? []) as { client_name: string | null }[])
      .map((w) => w.client_name)
      .filter((n): n is string => Boolean(n))
  );

  return {
    totalCount: totalCount ?? 0,
    publishedCount: publishedCount ?? 0,
    draftCount: draftCount ?? 0,
    clientCount: clientNames.size,
    recentWorks: (recentWorks ?? []) as Work[],
  };
}

export default function AdminDashboardPage() {
  const { data, loading } = useAdminQuery(fetchOverview);

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-slate-500">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定。
      </div>
    );
  }

  const stats = [
    { label: "全部作品", value: data?.totalCount },
    { label: "已發布", value: data?.publishedCount },
    { label: "草稿", value: data?.draftCount },
    { label: "合作業主", value: data?.clientCount },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-[#182569]">網站總覽</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="text-2xl font-bold text-[#182569]">{loading ? "…" : s.value ?? 0}</p>
          </div>
        ))}
      </div>

      <Link
        href="/admin/works/edit/"
        className="block rounded-xl bg-[#182569] px-5 py-3 text-center text-sm font-bold text-white hover:opacity-90"
      >
        ＋ 新增作品
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-bold text-[#182569]">最近編輯的作品</h2>
        {loading ? (
          <p className="text-sm text-slate-400">讀取中...</p>
        ) : data && data.recentWorks.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {data.recentWorks.map((w) => (
              <li key={w.id} className="flex items-center justify-between py-2 text-sm">
                <span className="truncate pr-2 text-slate-700">{w.title}</span>
                <Link href={`/admin/works/edit/?id=${w.id}`} className="shrink-0 text-xs text-[#182569] underline">
                  編輯 →
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400">目前還沒有作品資料。</p>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-bold text-[#182569]">快速管理</h2>
        <ul className="divide-y divide-slate-100 text-sm">
          <li className="py-2">
            <Link href="/admin/profile" className="text-slate-700 hover:text-[#182569]">
              編輯個人介紹 →
            </Link>
          </li>
          <li className="py-2">
            <Link href="/admin/clients" className="text-slate-700 hover:text-[#182569]">
              新增合作業主 →
            </Link>
          </li>
          <li className="py-2">
            <Link href="/admin/settings" className="text-slate-700 hover:text-[#182569]">
              更新課程公告 →
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
