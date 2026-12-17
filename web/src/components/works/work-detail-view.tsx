"use client";

import Image from "next/image";
import Link from "next/link";
import { RetroWindow } from "@/components/ui/retro-window";
import { WorkCard } from "@/components/works/work-card";
import { useLiveData } from "@/lib/live-data-context";
import { categoryHref, clientHref, contentTypeHref } from "@/lib/urls";
import {
  CATEGORY_TAG_CLASS,
  CLIENT_TAG_CLASS,
  CONTENT_TAG_CLASS,
  RELATED_WORKS_GRID_CLASS,
  relatedWorkCardVisibilityClass,
} from "@/lib/ui-constants";
import { formatPublishedDate, formatViewCount } from "@/lib/format";
import { selectRelatedWorks } from "@/lib/works-selectors";
import { trackEvent } from "@/lib/analytics";
import type { Work } from "@/types/database";

function formatSyncedAt(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} 更新`;
}

/**
 * 兩個平台的瀏覽數分開顯示、不合併計算：有數據就列出來（不論是 API 同步
 * 還是手動輸入的典藏數據），完全沒有數據的平台不顯示；每筆都附上數據
 * 最後更新時間（手動輸入的典藏數據沒有同步時間，不顯示日期，不捏造）。
 */
function platformStats(
  work: Work
): { key: string; label: string; viewCount: number; syncedAt: string | null; archived?: boolean }[] {
  const stats: { key: string; label: string; viewCount: number; syncedAt: string | null; archived?: boolean }[] = [];
  if (work.instagram_view_count !== null) {
    stats.push({
      key: "ig",
      label: "Instagram 觀看數",
      viewCount: work.instagram_view_count,
      syncedAt: formatSyncedAt(work.instagram_last_synced_at),
    });
  }
  if (work.youtube_view_count !== null) {
    stats.push({
      key: "yt",
      label: "YouTube 觀看數",
      viewCount: work.youtube_view_count,
      syncedAt: formatSyncedAt(work.youtube_last_synced_at),
    });
  }
  if (work.manual_historical_view_count !== null) {
    stats.push({
      key: "archive",
      label: "典藏歷史觀看數",
      viewCount: work.manual_historical_view_count,
      syncedAt: null,
      archived: true,
    });
  }
  return stats;
}

/** 可點擊的「前往觀看」連結：Instagram／YouTube／備份連結（例如典藏影片的雲端分享連結）。 */
function platformLinks(work: Work): { label: string; href: string; platform: string }[] {
  const links: { label: string; href: string; platform: string }[] = [];
  if (work.instagram_url) links.push({ label: "前往 Instagram 觀看 →", href: work.instagram_url, platform: "instagram" });
  if (work.youtube_url) links.push({ label: "前往 YouTube 觀看 →", href: work.youtube_url, platform: "youtube" });
  if (work.other_url) links.push({ label: "觀看備份影片 →", href: work.other_url, platform: "other" });
  return links;
}

const OUTCOME_LABELS: Record<string, string> = {
  project_goal: "專案目標",
  creative_strategy: "創意策略",
  my_role: "我的負責工作",
  actual_result: "實際成效",
  highlight: "特殊亮點",
};

/**
 * 作品詳情頁的實際內容——Client Component，從 <LiveDataProvider> 的即時資料裡
 * 找出這支作品（見 lib/live-data-context.tsx）。/work/[id]/page.tsx（建置時已知
 * 的作品，有真正的 generateMetadata／OG 標籤）與 /work/page.tsx（用 ?id= 帶入、
 * 給後台剛發布、建置當下還不存在的新作品用）共用這個元件：
 *
 *   - 還沒確認即時資料前（isLive 還是 false）：顯示骨架載入，不要誤判成「不存在」。
 *   - 即時資料已確認、但清單裡找不到這個 id：代表作品不存在或已被下架/取消發布，
 *     顯示友善提示而不是直接讓頁面報錯——這也是「取消發布後前台移除該作品」
 *     在作品詳情頁本身的體現。
 *
 * 版面：桌機左右雙欄（左側9:16封面約佔35%寬、右側標題/標籤/觀看數/介紹/按鈕），
 * 手機維持單欄上下排列；下方另外有「更多［業主］作品」與 RELATED WORKS 區塊。
 */
export function WorkDetailView({ id }: { id: string | null }) {
  const { bundle, isLive } = useLiveData();

  if (!id) {
    return <EmptyNotice>找不到這支作品的連結。</EmptyNotice>;
  }

  const work = bundle.works.find((w) => w.id === id);

  if (!work) {
    if (!isLive) return <SkeletonNotice />;
    return <EmptyNotice>這支作品不存在，或已被下架／取消發布。</EmptyNotice>;
  }

  const category = work.category_id ? bundle.categories.find((c) => c.id === work.category_id) : undefined;
  const contentType = work.primary_content_type_id
    ? bundle.contentTypes.find((c) => c.id === work.primary_content_type_id)
    : undefined;
  const secondaryTags = bundle.workTags[work.id] ?? [];
  const outcomeList = bundle.workOutcomes[work.id] ?? [];
  const highlights = outcomeList.filter((o) => o.category === "highlight");
  const otherOutcomes = outcomeList.filter((o) => o.category !== "highlight");

  const stats = platformStats(work);
  const links = platformLinks(work);
  const publishedDate = formatPublishedDate(work.published_at, work.published_at_precision);

  const relatedWorks = selectRelatedWorks(bundle.works, work, 6);
  const hasMoreFromClient = work.client_name
    ? bundle.works.some((w) => w.id !== work.id && w.client_name === work.client_name)
    : false;

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-5 py-8 sm:px-8 sm:py-10">
      <Link href="/works" className="inline-block font-mono text-xs font-bold text-deep-blue hover:underline">
        ← 返回作品集
      </Link>

      <div className="grid gap-8 lg:grid-cols-[35%_1fr] lg:gap-10">
        {/* 左側：9:16 封面，桌機固定寬度並維持在可視範圍內，不變形。 */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative mx-auto aspect-[9/16] w-full max-w-xs overflow-hidden rounded-lg border-2 border-deep-blue bg-gradient-to-br from-ice-blue to-white lg:max-w-none">
            {work.cover_image_url ? (
              <Image
                src={work.cover_image_url}
                alt={`${work.title}（9:16 作品封面）`}
                fill
                sizes="(max-width: 1024px) 320px, 35vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center font-mono text-xs text-deep-blue/30">
                NO COVER
              </div>
            )}
            {links[0] && (
              <a
                href={links[0].href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="前往觀看"
                onClick={() => trackEvent("platform_link_click", { platform: links[0].platform, work_id: work.id, work_title: work.title })}
                className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-deep-blue/40 text-white backdrop-blur-sm transition hover:bg-deep-blue/60"
              >
                <span className="translate-x-[2px] text-xl">▶</span>
              </a>
            )}
          </div>
        </div>

        {/* 右側：標題、標籤、觀看數、介紹、觀看按鈕。 */}
        <div className="space-y-5">
          <div className="space-y-2">
            {publishedDate && <p className="font-mono text-xs text-deep-blue/50">{publishedDate}</p>}
            <h1 className="text-2xl font-black text-deep-blue sm:text-3xl">{work.title}</h1>
            <div className="flex flex-wrap gap-1.5">
              {category && (
                <Link
                  href={categoryHref(category.key)}
                  onClick={() => trackEvent("category_click", { category: category.key, source: "work_detail" })}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition hover:opacity-80 ${CATEGORY_TAG_CLASS}`}
                >
                  {category.display_name_full}
                </Link>
              )}
              {work.client_name && (
                <Link
                  href={clientHref(work.client_name)}
                  onClick={() => trackEvent("client_click", { client: work.client_name ?? undefined, source: "work_detail" })}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition hover:opacity-80 ${CLIENT_TAG_CLASS}`}
                >
                  {work.client_name}
                </Link>
              )}
              {contentType && (
                <Link
                  href={contentTypeHref(contentType.key)}
                  onClick={() => trackEvent("content_type_click", { content_type: contentType.key, source: "work_detail" })}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition hover:opacity-80 ${CONTENT_TAG_CLASS}`}
                >
                  {contentType.name_zh}
                </Link>
              )}
              {secondaryTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-deep-blue/20 px-2.5 py-1 text-xs font-medium text-deep-blue/60"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {stats.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:max-w-md">
              {stats.map((s) => (
                <div
                  key={s.key}
                  className={`rounded-lg border p-3 ${
                    s.archived ? "border-amber-700/40 bg-amber-50/60" : "border-deep-blue/15 bg-ice-blue/30"
                  }`}
                >
                  <p className={`text-2xl font-black sm:text-3xl ${s.archived ? "text-amber-700" : "text-deep-blue"}`}>
                    {formatViewCount(s.viewCount)}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-deep-blue/50">{s.label}</p>
                  {s.syncedAt && <p className="font-mono text-[10px] text-deep-blue/35">{s.syncedAt}</p>}
                </div>
              ))}
            </div>
          )}

          {work.summary && <p className="max-w-xl text-sm leading-relaxed text-deep-blue/80">{work.summary}</p>}

          {highlights.length > 0 && (
            <div className="max-w-xl space-y-2">
              {highlights.map((o) => (
                <p
                  key={o.id}
                  className="rounded-lg border border-deep-blue/15 bg-ice-blue/40 px-4 py-2.5 text-sm font-semibold text-deep-blue"
                >
                  {o.content}
                </p>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("platform_link_click", { platform: link.platform, work_id: work.id, work_title: work.title })}
                className="inline-block rounded-full border-2 border-deep-blue bg-deep-blue px-5 py-2 text-sm font-bold text-white transition hover:opacity-90"
              >
                {link.label}
              </a>
            ))}
          </div>

          {otherOutcomes.length > 0 && (
            <RetroWindow title="project_outcome.log" className="max-w-xl">
              <div className="space-y-4">
                {otherOutcomes.map((o) => (
                  <div key={o.id}>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-deep-blue/60">
                      {OUTCOME_LABELS[o.category] ?? o.category}
                    </p>
                    <p className="text-sm text-deep-blue/80">{o.content}</p>
                  </div>
                ))}
              </div>
            </RetroWindow>
          )}

          {hasMoreFromClient && work.client_name && (
            <Link
              href={clientHref(work.client_name)}
              className="inline-block font-mono text-xs font-bold text-deep-blue hover:underline"
            >
              更多「{work.client_name}」的作品 →
            </Link>
          )}
        </div>
      </div>

      {relatedWorks.length > 0 && (
        <div className="border-t border-deep-blue/10 pt-8">
          <h2 className="mb-4 text-lg font-black italic uppercase tracking-tight text-deep-blue">Related Works</h2>
          <div className={RELATED_WORKS_GRID_CLASS}>
            {relatedWorks.map((w, i) => (
              <div key={w.id} className={relatedWorkCardVisibilityClass(i)}>
                <WorkCard
                  work={w}
                  category={w.category_id ? bundle.categories.find((c) => c.id === w.category_id) : undefined}
                  contentType={
                    w.primary_content_type_id
                      ? bundle.contentTypes.find((c) => c.id === w.primary_content_type_id)
                      : undefined
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SkeletonNotice() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-5 py-10 sm:px-8">
      <div className="mx-auto aspect-[9/16] w-full max-w-xs animate-pulse rounded-lg bg-ice-blue/40" />
      <div className="mx-auto h-6 w-2/3 animate-pulse rounded bg-ice-blue/40" />
      <div className="mx-auto h-4 w-1/3 animate-pulse rounded bg-ice-blue/40" />
    </div>
  );
}

function EmptyNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-5 py-20 text-center">
      <p className="text-sm text-deep-blue/60">{children}</p>
      <Link href="/works" className="font-mono text-xs font-bold text-deep-blue hover:underline">
        ← 回到全部作品
      </Link>
    </div>
  );
}
