"use client";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { useAdminQuery } from "@/lib/use-admin-query";
import { workHref } from "@/lib/urls";
import type { Category, ContentType, Work } from "@/types/database";

async function fetchWorksOverview() {
  const supabase = createClient();
  const [{ data, error }, { data: categoriesData }, { data: contentTypesData }] = await Promise.all([
    supabase.from("works").select("*").order("display_order"),
    supabase.from("categories").select("*"),
    supabase.from("content_types").select("*"),
  ]);
  if (error) throw error;
  return {
    works: (data ?? []) as Work[],
    categories: (categoriesData ?? []) as Category[],
    contentTypes: (contentTypesData ?? []) as ContentType[],
  };
}

/**
 * 作品管理列表——目前仍是「唯讀預覽」（確認資料庫連線與分類資料正確）；
 * 真正的新增／編輯／刪除／圖片上傳表單，會在您完成 Supabase 連線設定
 * （supabase/README.md）之後開始建置與實測，才能對著真實資料庫開發，
 * 而不是對著還沒連線的設計圖寫程式。
 */
export default function AdminWorksPage() {
  const { data, error, loading } = useAdminQuery(fetchWorksOverview);

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-deep-blue/60">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定。
      </div>
    );
  }

  const works = data?.works ?? [];
  const categoryById = new Map((data?.categories ?? []).map((c) => [c.id, c]));
  const contentTypeById = new Map((data?.contentTypes ?? []).map((c) => [c.id, c]));

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-deep-blue">作品管理（唯讀預覽）</h1>
      {error && <p className="text-xs text-red-600">讀取失敗：{error}（請確認資料庫 migrations 是否已套用）</p>}
      {loading ? (
        <p className="text-sm text-deep-blue/40">讀取中...</p>
      ) : works.length === 0 ? (
        <p className="text-sm text-deep-blue/50">
          目前資料庫裡還沒有作品資料。依照 <code>supabase/README.md</code> 步驟五執行{" "}
          <code>scripts/import-works.mjs</code> 可以匯入8支現有作品的真實資料。
        </p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-deep-blue/40">
            <tr>
              <th className="py-2">標題</th>
              <th>業主</th>
              <th>產業</th>
              <th>內容類型</th>
              <th>狀態</th>
              <th>IG瀏覽數</th>
              <th>YT瀏覽數</th>
              <th>連結</th>
            </tr>
          </thead>
          <tbody>
            {works.map((w) => (
              <tr key={w.id} className="border-t border-deep-blue/5">
                <td className="py-2">{w.title}</td>
                <td>{w.client_name}</td>
                <td>{w.category_id ? categoryById.get(w.category_id)?.display_name_short ?? "—" : "—"}</td>
                <td>
                  {w.primary_content_type_id
                    ? contentTypeById.get(w.primary_content_type_id)?.name_zh ?? "—"
                    : "—"}
                </td>
                <td>{w.status}</td>
                <td>{w.instagram_view_count?.toLocaleString() ?? "—"}</td>
                <td>{w.youtube_view_count?.toLocaleString() ?? "—"}</td>
                <td>
                  <a
                    href={workHref(w.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-deep-blue/60 underline hover:text-deep-blue"
                  >
                    開啟 →
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="pt-4 text-xs text-deep-blue/40">
        完整的新增／編輯／刪除／分類／標籤／精選案例切換功能，會在 Supabase 連線設定完成後開始建置與實測。
      </p>
    </div>
  );
}
