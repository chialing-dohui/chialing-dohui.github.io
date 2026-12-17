import type { Work } from "@/types/database";

function formatViewCount(n: number): string {
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}萬`;
  return n.toLocaleString();
}

/**
 * Phase 2 功能性作品卡片——顯示真實資料欄位（標題／案主／瀏覽數），
 * 正式視覺樣式（9:16縮圖、Chrome風格編號等）留待 Phase 3 依視覺規範重作。
 */
export function WorkCard({ work, rank }: { work: Work; rank?: number }) {
  return (
    <a
      href={work.video_url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl border border-deep-blue/10 bg-white p-4 transition hover:border-ice-blue hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        {rank !== undefined && (
          <span className="text-xs font-bold text-chrome-dark">
            {String(rank).padStart(2, "0")}
          </span>
        )}
        <span className="text-xs font-bold text-deep-blue">
          {formatViewCount(work.view_count)} 次瀏覽
        </span>
      </div>
      <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-deep-blue">
        {work.title}
      </h3>
      {work.client_name && (
        <p className="mt-1 text-xs text-deep-blue/50">{work.client_name}</p>
      )}
    </a>
  );
}
