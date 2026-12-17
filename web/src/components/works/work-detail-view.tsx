"use client";

import Image from "next/image";
import Link from "next/link";
import { RetroWindow } from "@/components/ui/retro-window";
import { useLiveData } from "@/lib/live-data-context";
import { categoryHref, clientHref, contentTypeHref } from "@/lib/urls";
import { CATEGORY_TAG_CLASS, CLIENT_TAG_CLASS, CONTENT_TAG_CLASS } from "@/lib/ui-constants";
import type { Work } from "@/types/database";

function formatViewCount(n: number): string {
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}萬`;
  return n.toLocaleString();
}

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
function platformStats(work: Work): { label: string; viewCount: number; syncedAt: string | null }[] {
  const stats: { label: string; viewCount: number; syncedAt: string | null }[] = [];
  if (work.instagram_view_count !== null) {
    stats.push({
      label: "Instagram",
      viewCount: work.instagram_view_count,
      syncedAt: formatSyncedAt(work.instagram_last_synced_at),
    });
  }
  if (work.youtube_view_count !== null) {
    stats.push({
      label: "YouTube",
      viewCount: work.youtube_view_count,
      syncedAt: formatSyncedAt(work.youtube_last_synced_at),
    });
  }
  if (work.manual_historical_view_count !== null) {
    stats.push({ label: "典藏歷史觀看數", viewCount: work.manual_historical_view_count, syncedAt: null });
  }
  return stats;
}

/** 可點擊的「前往觀看」連結：Instagram／YouTube／備份連結（例如典藏影片的雲端分享連結）。 */
function platformLinks(work: Work): { label: string; href: string }[] {
  const links: { label: string; href: string }[] = [];
  if (work.instagram_url) links.push({ label: "前往 Instagram 觀看 →", href: work.instagram_url });
  if (work.youtube_url) links.push({ label: "前往 YouTube 觀看 →", href: work.youtube_url });
  if (work.other_url) links.push({ label: "觀看備份影片 →", href: work.other_url });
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

  const stats = platformStats(work);
  const links = platformLinks(work);

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-5 py-10 sm:px-8">
      {work.cover_image_url && (
        <div className="relative mx-auto aspect-[9/16] w-full max-w-xs overflow-hidden rounded-lg border-2 border-deep-blue">
          <Image src={work.cover_image_url} alt={work.title} fill className="object-cover" />
        </div>
      )}

      <div className="space-y-3 text-center">
        <h1 className="text-2xl font-black text-deep-blue sm:text-3xl">{work.title}</h1>

        <div className="flex flex-wrap justify-center gap-1.5">
          {category && (
            <Link
              href={categoryHref(category.key)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition hover:opacity-80 ${CATEGORY_TAG_CLASS}`}
            >
              {category.display_name_full}
            </Link>
          )}
          {work.client_name && (
            <Link
              href={clientHref(work.client_name)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition hover:opacity-80 ${CLIENT_TAG_CLASS}`}
            >
              {work.client_name}
            </Link>
          )}
          {contentType && (
            <Link
              href={contentTypeHref(contentType.key)}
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

        {stats.length > 0 && (
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 font-mono text-xs text-deep-blue/60">
            {stats.map((s) => (
              <span key={s.label}>
                {s.label} {formatViewCount(s.viewCount)} 次瀏覽
                {s.syncedAt && <span className="text-deep-blue/40">（{s.syncedAt}）</span>}
              </span>
            ))}
          </div>
        )}

        {work.summary && <p className="mx-auto max-w-xl text-sm text-deep-blue/80">{work.summary}</p>}
        <div className="flex flex-wrap justify-center gap-2">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-full border-2 border-deep-blue bg-deep-blue px-5 py-2 text-sm font-bold text-white transition hover:opacity-90"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>

      {outcomeList.length > 0 && (
        <RetroWindow title="project_outcome.log">
          <div className="space-y-4">
            {outcomeList.map((o) => (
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
    </div>
  );
}

function SkeletonNotice() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-5 py-10 sm:px-8">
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
