import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { Work } from "@/types/database";

export const dynamic = "force-dynamic";

/**
 * 作品管理列表——Phase 2 先做「唯讀列表」確認資料庫連線與資料正確，
 * 完整的新增/編輯/刪除表單是 Phase 4「後台管理介面 CRUD」的範圍。
 */
export default async function AdminWorksPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-deep-blue/60">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定。
      </div>
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("works")
    .select("*")
    .order("display_order");

  const works = (data ?? []) as Work[];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-deep-blue">作品管理（唯讀預覽）</h1>
      {error && (
        <p className="text-xs text-red-600">
          讀取失敗：{error.message}（請確認資料庫 migrations 是否已套用）
        </p>
      )}
      {works.length === 0 ? (
        <p className="text-sm text-deep-blue/50">
          目前資料庫裡還沒有作品資料。執行{" "}
          <code>scripts/import-works.ts</code> 可以匯入8支現有作品的真實資料。
        </p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-deep-blue/40">
            <tr>
              <th className="py-2">標題</th>
              <th>案主</th>
              <th>狀態</th>
              <th>瀏覽數</th>
            </tr>
          </thead>
          <tbody>
            {works.map((w) => (
              <tr key={w.id} className="border-t border-deep-blue/5">
                <td className="py-2">{w.title}</td>
                <td>{w.client_name}</td>
                <td>{w.status}</td>
                <td>{w.view_count.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="pt-4 text-xs text-deep-blue/40">
        完整的新增／編輯／刪除／分類／標籤／精選案例切換功能屬於 Phase 4 範圍，尚未實作。
      </p>
    </div>
  );
}
