import Image from "next/image";
import Link from "next/link";
import { CATEGORY_TAG_CLASS, CLIENT_TAG_CLASS, CONTENT_TAG_CLASS } from "@/lib/ui-constants";
import { categoryHref, clientHref, contentTypeHref, workHref } from "@/lib/urls";
import type { Category, ContentType, Work } from "@/types/database";

function formatViewCount(n: number): string {
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}萬`;
  return n.toLocaleString();
}

function formatPublishedDate(publishedAt: string | null, precision: string | null): string | null {
  if (!publishedAt) return null;
  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return null;
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if (precision === "day") return `${year}年${month}月${day}日`;
  if (precision === "month") return `${year}年${month}月`;
  return `${year}年`;
}

/**
 * 全站統一的 9:16 直式作品卡片——排行榜、近期作品、作品總覽、產業分類頁、
 * 業主作品頁都使用這一份規格（Phase 3 V3 修正稿 01／02）。
 */
export function WorkCard({
  work,
  rank,
  category,
  contentType,
}: {
  work: Work;
  rank?: number;
  category?: Category;
  contentType?: ContentType;
}) {
  const publishedDate = formatPublishedDate(work.published_at, work.published_at_precision);
  const hasPlatformViews = work.instagram_view_count !== null || work.youtube_view_count !== null;

  return (
    <div>
      <Link href={workHref(work.id)} className="group block">
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-lg border-2 border-deep-blue bg-gradient-to-br from-ice-blue to-white">
          {work.cover_image_url ? (
            <Image
              src={work.cover_image_url}
              alt={work.title}
              fill
              sizes="(max-width: 768px) 45vw, 200px"
              className="object-cover transition group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-mono text-xs text-deep-blue/30">
              NO COVER
            </div>
          )}
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-deep-blue/35 text-white backdrop-blur-sm transition group-hover:bg-deep-blue/55"
          >
            <span className="translate-x-[1px] text-[11px]">▶</span>
          </span>
          {rank !== undefined && (
            <span className="absolute left-1.5 top-1.5 rounded border-2 border-deep-blue bg-white px-1.5 py-0.5 font-mono text-xs font-black text-deep-blue shadow-[2px_2px_0_rgba(24,37,105,0.3)]">
              #{rank}
            </span>
          )}
          {hasPlatformViews ? (
            <div className="absolute bottom-1.5 left-1.5 flex flex-col items-start gap-0.5">
              {work.instagram_view_count !== null && (
                <span className="flex items-center gap-1 rounded-full border border-deep-blue/40 bg-white/95 px-2 py-0.5 font-mono text-[10px] font-bold text-deep-blue">
                  <span aria-hidden="true" className="text-[8px]">
                    IG
                  </span>
                  {formatViewCount(work.instagram_view_count)}
                </span>
              )}
              {work.youtube_view_count !== null && (
                <span className="flex items-center gap-1 rounded-full border border-deep-blue/40 bg-white/95 px-2 py-0.5 font-mono text-[10px] font-bold text-deep-blue">
                  <span aria-hidden="true" className="text-[8px]">
                    YT
                  </span>
                  {formatViewCount(work.youtube_view_count)}
                </span>
              )}
            </div>
          ) : (
            work.manual_historical_view_count !== null && (
              <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full border border-amber-700/50 bg-white/95 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-700">
                典藏 {formatViewCount(work.manual_historical_view_count)}
              </span>
            )
          )}
        </div>
        {publishedDate && (
          <p className="mt-1.5 font-mono text-[11px] font-medium text-deep-blue/60">{publishedDate}</p>
        )}
        <h3 className="mt-1 line-clamp-2 text-sm font-bold text-deep-blue">{work.title}</h3>
      </Link>
      <div className="mt-1 flex flex-wrap gap-1">
        {category && (
          <Link
            href={categoryHref(category.key)}
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition hover:opacity-80 ${CATEGORY_TAG_CLASS}`}
          >
            {category.display_name_full}
          </Link>
        )}
        {work.client_name && (
          <Link
            href={clientHref(work.client_name)}
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition hover:opacity-80 ${CLIENT_TAG_CLASS}`}
          >
            {work.client_name}
          </Link>
        )}
        {contentType && (
          <Link
            href={contentTypeHref(contentType.key)}
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition hover:opacity-80 ${CONTENT_TAG_CLASS}`}
          >
            {contentType.name_zh}
          </Link>
        )}
      </div>
    </div>
  );
}
