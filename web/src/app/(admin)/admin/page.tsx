import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-deep-blue/60">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定。
      </div>
    );
  }

  const supabase = await createClient();
  const [{ count: worksCount }, { count: seriesCount }, { count: draftCount }] =
    await Promise.all([
      supabase.from("works").select("*", { count: "exact", head: true }),
      supabase.from("project_series").select("*", { count: "exact", head: true }),
      supabase.from("works").select("*", { count: "exact", head: true }).eq("status", "draft"),
    ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-deep-blue">儀表板</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-deep-blue/10 bg-white p-4">
          <p className="text-xs text-deep-blue/50">作品總數</p>
          <p className="text-2xl font-bold text-deep-blue">{worksCount ?? 0}</p>
        </div>
        <div className="rounded-xl border border-deep-blue/10 bg-white p-4">
          <p className="text-xs text-deep-blue/50">特殊企劃系列</p>
          <p className="text-2xl font-bold text-deep-blue">{seriesCount ?? 0}</p>
        </div>
        <div className="rounded-xl border border-deep-blue/10 bg-white p-4">
          <p className="text-xs text-deep-blue/50">草稿中</p>
          <p className="text-2xl font-bold text-deep-blue">{draftCount ?? 0}</p>
        </div>
      </div>
      <p className="text-xs text-deep-blue/40">
        作品／系列的新增、編輯、刪除完整表單屬於 Phase 4「後台管理介面 CRUD」範圍，
        這裡先確認登入與資料庫連線本身正常運作。
      </p>
    </div>
  );
}
