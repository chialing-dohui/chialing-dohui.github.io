"use client";

import { useState } from "react";

const RANGES = [
  { key: "total", label: "總瀏覽數" },
  { key: "7d", label: "近7天" },
  { key: "30d", label: "近30天" },
  { key: "90d", label: "近90天" },
] as const;

export type RankingRange = (typeof RANGES)[number]["key"];

/**
 * 排行榜時間區間切換 UI。
 *
 * 目前「總瀏覽數」是唯一已串接真實資料的區間（直接使用 works.instagram_view_count，
 * 排行榜固定依 Instagram 數據排序）；7/30/90天區間需要 work_metrics_history
 * 累積足夠的歷史快照後才能計算差值，
 * 這裡先做好可切換的介面，選到尚未就緒的區間時用提示文字說明，而不是悄悄
 * 顯示同一份資料造成誤解。
 */
export function SegmentedTabs({ onChange }: { onChange?: (range: RankingRange) => void }) {
  const [active, setActive] = useState<RankingRange>("total");

  return (
    <div className="space-y-2">
      <div className="inline-flex rounded-full border border-deep-blue/15 bg-white/70 p-1 text-xs">
        {RANGES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => {
              setActive(r.key);
              onChange?.(r.key);
            }}
            className={`rounded-full px-3 py-1.5 font-medium transition ${
              active === r.key
                ? "bg-deep-blue text-white shadow-chrome"
                : "text-deep-blue/50 hover:text-deep-blue"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
      {active !== "total" && (
        <p className="font-mono text-[11px] text-chrome-dark">
          📊 此區間排行榜將在累積足夠歷史數據後自動更新，目前顯示的仍是總瀏覽數排序。
        </p>
      )}
    </div>
  );
}
