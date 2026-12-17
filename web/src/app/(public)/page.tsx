import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { Sparkle } from "@/components/ui/sparkle";
import { RetroRankingWindow } from "@/components/ui/retro-ranking-window";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { CategoryCard } from "@/components/works/category-card";
import { SeriesCard } from "@/components/works/series-card";
import { WorkCard } from "@/components/works/work-card";
import { buildWorkItemListJsonLd, SITE } from "@/lib/seo";
import {
  getCategories,
  getFeaturedWorks,
  getLatestWorks,
  getPublishedSeriesList,
  getRankedWorks,
} from "@/lib/works-data";
import type { Category } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [ranking, categoriesResult, latest, featured, seriesResult] = await Promise.all([
    getRankedWorks(5),
    getCategories(),
    getLatestWorks(4),
    getFeaturedWorks(4),
    getPublishedSeriesList(4),
  ]);

  const categories = categoriesResult.categories;
  const categoryLabel = new Map(categories.map((c: Category) => [c.id, c.display_name_full]));

  return (
    <div className="space-y-14 px-4 py-8 sm:px-8 sm:py-10">
      {/* Hero */}
      <section className="relative grid gap-6 pt-2 sm:grid-cols-[auto_1fr] sm:items-start sm:gap-2">
        <Image
          src="/design/hero-dv-camera.png"
          alt=""
          width={120}
          height={90}
          className="absolute -top-6 left-0 hidden w-28 -rotate-6 sm:block"
          aria-hidden="true"
        />
        <div className="hidden sm:block sm:w-28" aria-hidden="true" />

        <div className="relative space-y-3">
          <Sparkle size={22} className="absolute -top-2 left-20 sm:left-40" />
          <Sparkle size={16} className="absolute right-24 top-6 opacity-70" />

          <Image
            src="/design/brand-wordmark.png"
            alt="CHIALING+0"
            width={2071}
            height={416}
            priority
            className="h-auto w-full max-w-[560px]"
          />
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-deep-blue/70 sm:text-sm">
            {SITE.jobTitle}
          </p>
          <p className="text-sm font-medium text-deep-blue/80">短影音導演・創意企劃・內容策略</p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="#ranking"
              className="rounded-full border-2 border-deep-blue bg-deep-blue px-5 py-2 text-sm font-bold text-white transition hover:opacity-90"
            >
              看作品 →
            </Link>
            <Link
              href="/contact"
              className="rounded-full border-2 border-deep-blue px-5 py-2 text-sm font-bold text-deep-blue transition hover:bg-ice-blue/40"
            >
              合作洽詢
            </Link>
          </div>
        </div>

        <div className="relative mx-auto hidden w-full max-w-xs sm:col-start-2 sm:row-start-1 sm:ml-auto sm:block sm:justify-self-end">
          <Image
            src="/design/hero-collage.png"
            alt="CD 隨身聽與翻蓋手機的 Y2K 視覺拼貼"
            width={1368}
            height={1029}
            className="h-auto w-full"
          />
        </div>
      </section>

      {/* 第一區塊：Reels 瀏覽數排行榜 */}
      <section id="ranking" className="scroll-mt-24">
        <RetroRankingWindow title="REELS RANKING">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <SegmentedTabs />
            <Link href="/works" className="font-mono text-xs font-bold text-deep-blue hover:underline">
              全站 Top 10 →
            </Link>
          </div>
          {ranking.works.length === 0 ? (
            <EmptyState>目前還沒有已發佈的作品。</EmptyState>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {ranking.works.map((work, i) => (
                  <WorkCard
                    key={work.id}
                    work={work}
                    rank={i + 1}
                    categoryLabel={work.category_id ? categoryLabel.get(work.category_id) : undefined}
                  />
                ))}
              </div>
              <script
                type="application/ld+json"
                // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWorkItemListJsonLd(ranking.works)) }}
              />
            </>
          )}
        </RetroRankingWindow>
      </section>

      {/* 第二區塊：四大產業分類 */}
      <section>
        <h2 className="mb-5 flex items-center gap-2 text-xl font-black uppercase tracking-tight text-deep-blue sm:text-2xl">
          Browse by Industry <Sparkle size={16} />
        </h2>
        {categories.length === 0 ? (
          <EmptyState>分類資料尚未就緒。</EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        )}
      </section>

      {/* 第三區塊：近期作品 */}
      <section>
        <div className="mb-5 flex items-center gap-3">
          <h2 className="whitespace-nowrap text-xl font-black uppercase tracking-tight text-deep-blue sm:text-2xl">
            Latest Works
          </h2>
          <span className="hidden flex-1 border-t border-dashed border-deep-blue/30 sm:block" aria-hidden="true" />
          <Sparkle size={14} className="hidden sm:block" />
          <Link
            href="/works"
            className="whitespace-nowrap font-mono text-xs font-bold text-deep-blue hover:underline"
          >
            更多作品 →
          </Link>
        </div>
        {latest.works.length === 0 ? (
          <EmptyState>目前還沒有已發佈的作品。</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {latest.works.map((work) => (
              <WorkCard
                key={work.id}
                work={work}
                categoryLabel={work.category_id ? categoryLabel.get(work.category_id) : undefined}
              />
            ))}
          </div>
        )}
      </section>

      {/*
        第四、五區塊：精選案例／特殊企劃——portfolio-final-design.png 設計稿沒有畫到這兩個區塊
        （稿件只到 Latest Works 為止），但這是先前已確認要保留的功能，所以沿用同一套新視覺語言
        （深藍邊框、同款卡片）延伸呈現，而不是直接省略。
      */}
      <section>
        <h2 className="mb-5 text-xl font-black uppercase tracking-tight text-deep-blue sm:text-2xl">
          Featured Projects
        </h2>
        {featured.works.length === 0 ? (
          <EmptyState>目前還沒有標記為「精選案例」的作品。</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featured.works.map((work) => (
              <WorkCard
                key={work.id}
                work={work}
                categoryLabel={work.category_id ? categoryLabel.get(work.category_id) : undefined}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-5 text-xl font-black uppercase tracking-tight text-deep-blue sm:text-2xl">
          Special Projects
        </h2>
        {seriesResult.series.length === 0 ? (
          <EmptyState>目前還沒有已發佈的特殊企劃系列。</EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {seriesResult.series.map((s) => (
              <SeriesCard key={s.id} series={s} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
