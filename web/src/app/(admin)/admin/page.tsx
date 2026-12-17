"use client";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { useAdminQuery } from "@/lib/use-admin-query";

async function fetchCounts() {
  const supabase = createClient();
  const [{ count: worksCount }, { count: seriesCount }, { count: draftCount }] = await Promise.all([
    supabase.from("works").select("*", { count: "exact", head: true }),
    supabase.from("project_series").select("*", { count: "exact", head: true }),
    supabase.from("works").select("*", { count: "exact", head: true }).eq("status", "draft"),
  ]);
  return { worksCount: worksCount ?? 0, seriesCount: seriesCount ?? 0, draftCount: draftCount ?? 0 };
}

export default function AdminDashboardPage() {
  const { data, loading } = useAdminQuery(fetchCounts);

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-deep-blue/60">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定。
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-deep-blue">儀表板</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-deep-blue/10 bg-white p-4">
          <p className="text-xs text-deep-blue/50">作品總數</p>
          <p className="text-2xl font-bold text-deep-blue">{loading ? "…" : data?.worksCount ?? 0}</p>
        </div>
        <div className="rounded-xl border border-deep-blue/10 bg-white p-4">
          <p className="text-xs text-deep-blue/50">特殊企劃系列</p>
          <p className="text-2xl font-bold text-deep-blue">{loading ? "…" : data?.seriesCount ?? 0}</p>
        </div>
        <div className="rounded-xl border border-deep-blue/10 bg-white p-4">
          <p className="text-xs text-deep-blue/50">草稿中</p>
          <p className="text-2xl font-bold text-deep-blue">{loading ? "…" : data?.draftCount ?? 0}</p>
        </div>
      </div>
    </div>
  );
}
