"use client";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { ClientEditor } from "@/components/admin/client-editor";
import { useAdminQuery } from "@/lib/use-admin-query";
import type { Client, Work } from "@/types/database";

async function fetchClients() {
  const supabase = createClient();
  const [{ data: clients, error }, { data: works }] = await Promise.all([
    supabase.from("clients").select("*").order("sort_order"),
    supabase.from("works").select("client_name").eq("status", "published"),
  ]);
  if (error) throw error;

  const workCount = new Map<string, number>();
  for (const w of (works ?? []) as Pick<Work, "client_name">[]) {
    if (!w.client_name) continue;
    workCount.set(w.client_name, (workCount.get(w.client_name) ?? 0) + 1);
  }

  return { clients: (clients ?? []) as Client[], workCount: Object.fromEntries(workCount) };
}

/** 「業主管理」——Logo／頭像上傳、名稱、排序、首頁顯示開關；作品數量自動計算，不可手動改。 */
export default function AdminClientsPage() {
  const { data, error, loading } = useAdminQuery(fetchClients);

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-deep-blue/60">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定，才能編輯業主資料。
        這個頁面的編輯介面已經完成、可以正常運作，只是需要先連上真正的資料庫才能實際儲存。
      </div>
    );
  }

  if (loading || !data) {
    return <div className="text-sm text-deep-blue/40">讀取中...</div>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-deep-blue">業主管理（BROWSE BY CLIENT）</h1>
      {error && <p className="text-xs text-red-600">讀取失敗：{error}（請確認 0008 migration 是否已套用）</p>}
      <ClientEditor initialClients={data.clients} workCount={data.workCount} />
    </div>
  );
}
