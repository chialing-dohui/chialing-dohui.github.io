"use client";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { useAdminQuery } from "@/lib/use-admin-query";
import type { ProjectSeries } from "@/types/database";

async function fetchSeries(): Promise<ProjectSeries[]> {
  const supabase = createClient();
  const { data, error } = await supabase.from("project_series").select("*").order("display_order");
  if (error) throw error;
  return (data ?? []) as ProjectSeries[];
}

/**
 * 特殊企劃系列管理——唯讀預覽，確認 project_series/series_images 結構可用。
 * 完整的系列建立/編輯（系列名稱、介紹、多圖多影片管理）屬於之後階段範圍。
 */
export default function AdminSeriesPage() {
  const { data, error, loading } = useAdminQuery(fetchSeries);

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-deep-blue/60">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定。
      </div>
    );
  }

  const seriesList = data ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-deep-blue">特殊企劃系列管理（唯讀預覽）</h1>
      {error && <p className="text-xs text-red-600">讀取失敗：{error}</p>}
      {loading ? (
        <p className="text-sm text-deep-blue/40">讀取中...</p>
      ) : seriesList.length === 0 ? (
        <p className="text-sm text-deep-blue/50">
          目前還沒有任何特殊企劃系列。例如作品06「NewJeans〈How Sweet〉cover」可以在這裡建立對應的系列，補充系列名稱、完整介紹與額外圖片／影片。
        </p>
      ) : (
        <ul className="space-y-2 text-sm">
          {seriesList.map((s) => (
            <li key={s.id} className="rounded-lg border border-deep-blue/10 bg-white p-3">
              <p className="font-semibold text-deep-blue">{s.series_name}</p>
              <p className="text-xs text-deep-blue/40">狀態：{s.status}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="pt-4 text-xs text-deep-blue/40">
        完整的「建立系列／上傳多張圖片／把多支作品指派進同一系列」管理介面尚未實作。
      </p>
    </div>
  );
}
