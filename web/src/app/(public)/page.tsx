import type { Metadata } from "next";
import Link from "next/link";
import { ChromeHeading } from "@/components/ui/chrome-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { RetroWindow } from "@/components/ui/retro-window";
import { Section } from "@/components/ui/section";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { CategoryCard } from "@/components/works/category-card";
import { SeriesCard } from "@/components/works/series-card";
import { WorkCard } from "@/components/works/work-card";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { SITE, buildWorkItemListJsonLd } from "@/lib/seo";
import type { Category, ProjectSeries, Work } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" } };

async function getHomeData() {
  if (!isSupabaseConfigured()) {
    return { configured: false as const };
  }

  const supabase = await createClient();

  const [ranking, categories, featured, series] = await Promise.all([
    supabase
      .from("works")
      .select("*")
      .eq("status", "published")
      .order("view_count", { ascending: false })
      .limit(10),
    supabase.from("categories").select("*").order("sort_order"),
    supabase
      .from("works")
      .select("*")
      .eq("status", "published")
      .eq("is_featured", true)
      .order("display_order")
      .limit(6),
    supabase
      .from("project_series")
      .select("*")
      .eq("status", "published")
      .order("display_order")
      .limit(6),
  ]);

  return {
    configured: true as const,
    ranking: (ranking.data ?? []) as Work[],
    categories: (categories.data ?? []) as Category[],
    featured: (featured.data ?? []) as Work[],
    series: (series.data ?? []) as ProjectSeries[],
  };
}

export default async function HomePage() {
  const data = await getHomeData();

  return (
    <div className="mx-auto max-w-6xl space-y-20 px-5 py-10">
      {/* Hero */}
      <section className="grid gap-8 pt-8 sm:grid-cols-[1.1fr_0.9fr] sm:items-center">
        <div className="space-y-4">
          <ChromeHeading as="h1" className="text-5xl leading-none sm:text-6xl">
            CHIALING+0
          </ChromeHeading>
          <p className="font-mono text-sm uppercase tracking-[0.15em] text-chrome-dark">
            {SITE.jobTitle}
          </p>
          <p className="max-w-md text-sm leading-relaxed text-deep-blue/60">{SITE.bio}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="#ranking"
              className="rounded-full bg-deep-blue px-5 py-2 text-sm font-semibold text-white shadow-chrome transition hover:opacity-90"
            >
              看熱門作品 ↓
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-deep-blue/20 px-5 py-2 text-sm font-semibold text-deep-blue transition hover:bg-ice-blue/40"
            >
              合作洽詢
            </Link>
          </div>
        </div>
        <RetroWindow title="dohui_diary.exe">
          <p className="font-mono text-xs leading-relaxed text-deep-blue/60">
            <span className="text-chrome-dark">$</span> whoami
            <br />
            {SITE.personName}（@dohui_diary）
            <br />
            <span className="text-chrome-dark">$</span> skills --list
            <br />
            短影音編導 · 社群企劃 · 觀眾洞察 · 創意策略
            <br />
            <span className="text-chrome-dark">$</span> status
            <br />
            <span className="text-ice-blue bg-deep-blue px-1">open to work</span>
          </p>
        </RetroWindow>
      </section>

      {/* 第一區塊：Reels 瀏覽數排行榜 */}
      <Section
        id="ranking"
        eyebrow="Most Viewed"
        title="🏆 Reels 瀏覽數排行榜"
        description="全站 Top 10"
      >
        <div className="mb-5">
          <SegmentedTabs />
        </div>
        {!data.configured ? (
          <EmptyState>
            尚未連接 Supabase 資料庫——請依照 <code>supabase/README.md</code> 的步驟建立專案並設定{" "}
            <code>web/.env.local</code> 後，這裡會自動顯示真實的排行榜資料。
          </EmptyState>
        ) : data.ranking.length === 0 ? (
          <EmptyState>
            資料庫已連接，但目前還沒有任何「已發佈」的作品——請透過後台新增作品，或執行{" "}
            <code>scripts/import-works.mjs</code> 匯入現有8支作品的真實資料。
          </EmptyState>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {data.ranking.map((work, i) => (
                <WorkCard key={work.id} work={work} rank={i + 1} />
              ))}
            </div>
            <script
              type="application/ld+json"
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWorkItemListJsonLd(data.ranking)) }}
            />
          </>
        )}
      </Section>

      {/* 第二區塊：四大產業分類 */}
      <Section eyebrow="Browse" title="Work by Industry" description="依產業分類瀏覽作品">
        {!data.configured || data.categories.length === 0 ? (
          <EmptyState>分類資料尚未就緒（需先套用 0003_seed_categories.sql）。</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {data.categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        )}
      </Section>

      {/* 第三區塊：精選案例 */}
      <Section eyebrow="Highlights" title="Featured Projects" description="精選案例" star>
        {!data.configured ? (
          <EmptyState>尚未連接資料庫。</EmptyState>
        ) : data.featured.length === 0 ? (
          <EmptyState>目前還沒有標記為「精選案例」的作品。</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {data.featured.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        )}
      </Section>

      {/* 第四區塊：特殊企劃 */}
      <Section eyebrow="Beyond The Grid" title="Special Projects" description="特殊企劃">
        {!data.configured ? (
          <EmptyState>尚未連接資料庫。</EmptyState>
        ) : data.series.length === 0 ? (
          <EmptyState>
            目前還沒有已發佈的特殊企劃系列——例如「NewJeans〈How Sweet〉cover 企劃」可以之後透過後台補充系列介紹、
            圖片與影片後發佈。
          </EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {data.series.map((s) => (
              <SeriesCard key={s.id} series={s} />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
