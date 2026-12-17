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
import { WorkCard } from "@/components/works/work-card";
import { buildWorkItemListJsonLd, SITE } from "@/lib/seo";
import { CLIENT_GRID_CLASS, WORK_GRID_CLASS } from "@/lib/ui-constants";
import { getCategories, getClients, getLatestWorks, getRankedWorks } from "@/lib/works-data";
import type { Category } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [ranking, categoriesResult, clientsResult, latest] = await Promise.all([
    getRankedWorks(8),
    getCategories(),
    getClients(),
    getLatestWorks(8),
  ]);

  const categories = categoriesResult.categories;
  const categoryById = new Map(categories.map((c: Category) => [c.id, c]));
  const categoryOf = (categoryId: string | null) => (categoryId ? categoryById.get(categoryId) : undefined);

  return (
    <div className="space-y-14 px-4 py-8 sm:px-8 sm:py-10">
      {/* Header 區塊由 (public)/layout.tsx 的 <Navbar /> 提供 */}

      {/* Hero：左側字標+文案+按鈕、右側手機/CD拼貼，垂直置中對齊；高度完全由內容自然撐開，不加人工留白 */}
      <section className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6 lg:gap-10">
        <div className="relative w-full space-y-2 sm:w-[48%]">
          <Image
            src="/design/hero-dv-camera.png"
            alt=""
            width={1245}
            height={926}
            className="absolute -left-4 -top-9 hidden w-16 -rotate-6 sm:block lg:w-20 lg:-top-11"
            aria-hidden="true"
          />
          <Sparkle size={16} className="absolute -top-1 left-20 sm:left-28" />
          <Sparkle size={11} className="absolute right-6 top-1 opacity-70 sm:right-10" />

          <h1>
            <Image
              src="/design/brand-wordmark.png"
              alt="CHIALING+0"
              width={2071}
              height={416}
              priority
              className="h-auto w-full"
            />
          </h1>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-deep-blue/70 sm:text-sm">
            {SITE.jobTitle}
          </p>
          <p className="text-sm font-medium text-deep-blue/80">短影音導演・創意企劃・內容策略</p>

          <div className="flex flex-wrap gap-3 pt-1">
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

        <div className="hidden sm:block sm:w-[38%]">
          <Image
            src="/design/hero-collage.png"
            alt="CD 隨身聽與翻蓋手機的 Y2K 視覺拼貼"
            width={1368}
            height={1029}
            priority
            className="h-auto w-full"
          />
        </div>
      </section>

      {/* 1｜Reels 瀏覽數排行榜 */}
      <section id="ranking" className="scroll-mt-24">
        <RetroRankingWindow titleKey="ranking">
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
        <SectionTitle as="h2" titleKey="industry" className="mb-5" />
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
        <SectionTitle as="h2" titleKey="client" className="mb-1" />
        <p className="mb-5 text-sm text-deep-blue/60">依合作業主瀏覽作品</p>
        {clientsResult.clients.length === 0 ? (
          <EmptyState>目前還沒有合作業主資料。</EmptyState>
        ) : (
          <div className={CLIENT_GRID_CLASS}>
            {clientsResult.clients.map((client) => (
              <ClientCard key={client.name} client={client} />
            ))}
          </div>
        )}
      </section>

      {/* 4｜近期作品——完整的「全部作品」瀏覽／篩選在獨立的 /works 頁面 */}
      <section id="latest-works" className="scroll-mt-24">
        <div className="mb-5 flex items-center gap-3">
          <SectionTitle as="h2" titleKey="latest" className="whitespace-nowrap" />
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
        FEATURED PROJECTS／SPECIAL PROJECTS 暫時從首頁移除（只是前台展示暫停，
        資料、資料庫欄位、特殊企劃架構與後台管理功能完全保留，日後可視需求重新開放）。
        見 PROJECT_PLAN.md 第14.7節。
      */}

      {/* 5｜About Me——內容與 /about 獨立頁共用同一份簡介 */}
      <section id="about" className="scroll-mt-24">
        <SectionTitle as="h2" titleKey="about" className="mb-5" />
        <RetroWindow title="about_me.txt">
          <p className="text-sm leading-relaxed text-deep-blue/80">{SITE.bio}</p>
        </RetroWindow>
      </section>
    </div>
  );
}
