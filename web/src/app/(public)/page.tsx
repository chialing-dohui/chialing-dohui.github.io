import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { Sparkle } from "@/components/ui/sparkle";
import { RetroRankingWindow } from "@/components/ui/retro-ranking-window";
import { SectionTitle } from "@/components/ui/section-title";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { RetroWindow } from "@/components/ui/retro-window";
import { CategoryCard } from "@/components/works/category-card";
import { ClientCard } from "@/components/works/client-card";
import { SeriesCard } from "@/components/works/series-card";
import { WorkCard } from "@/components/works/work-card";
import { buildWorkItemListJsonLd, SITE } from "@/lib/seo";
import { WORK_GRID_CLASS } from "@/lib/ui-constants";
import {
  getAllWorks,
  getCategories,
  getClients,
  getFeaturedWorks,
  getLatestWorks,
  getPublishedSeriesList,
  getRankedWorks,
} from "@/lib/works-data";
import type { Category } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [ranking, categoriesResult, clientsResult, allWorksResult, latest, featured, seriesResult] =
    await Promise.all([
      getRankedWorks(5),
      getCategories(),
      getClients(),
      getAllWorks(),
      getLatestWorks(4),
      getFeaturedWorks(4),
      getPublishedSeriesList(4),
    ]);

  const categories = categoriesResult.categories;
  const categoryById = new Map(categories.map((c: Category) => [c.id, c]));
  const categoryOf = (categoryId: string | null) => (categoryId ? categoryById.get(categoryId) : undefined);

  return (
    <div className="space-y-14 px-4 py-8 sm:px-8 sm:py-10">
      {/* Header 區塊由 (public)/layout.tsx 的 <Navbar /> 提供 */}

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

      {/* 1｜Reels 瀏覽數排行榜 */}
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
              <div className={WORK_GRID_CLASS}>
                {ranking.works.map((work, i) => (
                  <WorkCard key={work.id} work={work} rank={i + 1} category={categoryOf(work.category_id)} />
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

      {/* 2｜四大產業分類 */}
      <section id="browse-industry" className="scroll-mt-24">
        <SectionTitle
          as="h2"
          text="BROWSE BY INDUSTRY"
          className="mb-5 flex items-center gap-2 text-xl sm:text-2xl"
        />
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

      {/* 3｜BROWSE BY CLIENT——獨立大區塊，不與產業分類擠在同一排 */}
      <section id="browse-client" className="scroll-mt-24">
        <SectionTitle
          as="h2"
          text="BROWSE BY CLIENT"
          className="mb-1 flex items-center gap-2 text-xl sm:text-2xl"
        />
        <p className="mb-5 text-sm text-deep-blue/60">依合作業主瀏覽作品</p>
        {clientsResult.clients.length === 0 ? (
          <EmptyState>目前還沒有合作業主資料。</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {clientsResult.clients.map((client) => (
              <ClientCard key={client.name} client={client} />
            ))}
          </div>
        )}
      </section>

      {/* 4｜作品總覽 */}
      <section id="all-works" className="scroll-mt-24">
        <div className="mb-5 flex items-center gap-3">
          <SectionTitle as="h2" text="ALL WORKS" className="whitespace-nowrap text-xl sm:text-2xl" />
          <span className="hidden flex-1 border-t border-dashed border-deep-blue/30 sm:block" aria-hidden="true" />
          <Link href="/works" className="whitespace-nowrap font-mono text-xs font-bold text-deep-blue hover:underline">
            查看全部 →
          </Link>
        </div>
        {allWorksResult.works.length === 0 ? (
          <EmptyState>目前還沒有已發佈的作品。</EmptyState>
        ) : (
          <div className={WORK_GRID_CLASS}>
            {allWorksResult.works.map((work) => (
              <WorkCard key={work.id} work={work} category={categoryOf(work.category_id)} />
            ))}
          </div>
        )}
      </section>

      {/* 5｜近期作品 */}
      <section id="latest-works" className="scroll-mt-24">
        <div className="mb-5 flex items-center gap-3">
          <SectionTitle as="h2" text="LATEST WORKS" className="whitespace-nowrap text-xl sm:text-2xl" />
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
          <div className={WORK_GRID_CLASS}>
            {latest.works.map((work) => (
              <WorkCard key={work.id} work={work} category={categoryOf(work.category_id)} />
            ))}
          </div>
        )}
      </section>

      {/*
        6、7｜精選案例／特殊企劃——portfolio-final-v3.png 設計稿沒有畫到這兩個區塊
        （稿件只到 BROWSE BY CLIENT 為止），但這是先前已確認要保留的功能，
        所以沿用同一套視覺語言延伸呈現，而不是直接省略。
      */}
      <section id="featured" className="scroll-mt-24">
        <SectionTitle as="h2" text="FEATURED PROJECTS" className="mb-5 text-xl sm:text-2xl" />
        {featured.works.length === 0 ? (
          <EmptyState>目前還沒有標記為「精選案例」的作品。</EmptyState>
        ) : (
          <div className={WORK_GRID_CLASS}>
            {featured.works.map((work) => (
              <WorkCard key={work.id} work={work} category={categoryOf(work.category_id)} />
            ))}
          </div>
        )}
      </section>

      <section id="special-projects" className="scroll-mt-24">
        <SectionTitle as="h2" text="SPECIAL PROJECTS" className="mb-5 text-xl sm:text-2xl" />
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

      {/* 8｜About Me——首頁區塊順序要求新增，內容與 /about 獨立頁共用同一份簡介 */}
      <section id="about" className="scroll-mt-24">
        <SectionTitle as="h2" text="ABOUT ME" className="mb-5 text-xl sm:text-2xl" />
        <RetroWindow title="about_me.txt">
          <p className="text-sm leading-relaxed text-deep-blue/80">{SITE.bio}</p>
        </RetroWindow>
      </section>
    </div>
  );
}
