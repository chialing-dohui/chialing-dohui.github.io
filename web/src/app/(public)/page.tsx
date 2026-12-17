import { ChromeHeading } from "@/components/ui/chrome-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkCard } from "@/components/works/work-card";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { Category, ProjectSeries, Work } from "@/types/database";
import Link from "next/link";

export const dynamic = "force-dynamic";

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
    <div className="mx-auto max-w-6xl space-y-16 px-5 py-10">
      {/* Hero */}
      <section className="space-y-2 pt-6">
        <ChromeHeading as="h1" className="text-4xl sm:text-5xl">
          CHIALING Portfolio
        </ChromeHeading>
        <p className="text-sm text-deep-blue/60">
          Creative Strategist / Storyteller — 內容策略 × 短影音創作 × 社群行銷
        </p>
        <p className="text-xs text-chrome-dark">
          （目前為 Phase 2 功能性佔位版型，正式視覺設計將於 Phase 3 依
          design-reference/y2k-portfolio-reference.png 的方向重新製作）
        </p>
      </section>

      {/* 第一區塊：Reels 瀏覽數排行榜（PROJECT_PLAN.md 第3節，首頁第一個主要內容區塊） */}
      <section>
        <ChromeHeading className="text-2xl">🏆 Reels 瀏覽數排行榜</ChromeHeading>
        <p className="mb-4 mt-1 text-xs text-deep-blue/50">
          全站 Top 10（依目前累積總瀏覽數排序）
        </p>
        {!data.configured ? (
          <EmptyState>
            尚未連接 Supabase 資料庫——請依照 <code>supabase/README.md</code>{" "}
            的步驟建立專案並設定 <code>web/.env.local</code>
            後，這裡會自動顯示真實的排行榜資料。
          </EmptyState>
        ) : data.ranking.length === 0 ? (
          <EmptyState>
            資料庫已連接，但目前還沒有任何「已發佈」的作品——請透過後台新增作品，或執行{" "}
            <code>scripts/import-works.ts</code> 匯入現有8支作品的真實資料。
          </EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {data.ranking.map((work, i) => (
              <WorkCard key={work.id} work={work} rank={i + 1} />
            ))}
          </div>
        )}
      </section>

      {/* 第二區塊：四大產業分類 */}
      <section>
        <ChromeHeading className="text-2xl">Work by Industry</ChromeHeading>
        <p className="mb-4 mt-1 text-xs text-deep-blue/50">依產業分類瀏覽作品</p>
        {!data.configured || data.categories.length === 0 ? (
          <EmptyState>分類資料尚未就緒（需先套用 0003_seed_categories.sql）。</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {data.categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/works/${cat.key}`}
                className="rounded-xl border border-deep-blue/10 bg-white p-5 text-center transition hover:border-ice-blue hover:shadow-md"
              >
                <p className="font-semibold text-deep-blue">{cat.display_name_short}</p>
                <p className="mt-1 text-xs text-deep-blue/40">{cat.display_name_full}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 第三區塊：精選案例 */}
      <section>
        <ChromeHeading className="text-2xl">Featured Projects</ChromeHeading>
        <p className="mb-4 mt-1 text-xs text-deep-blue/50">精選案例</p>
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
      </section>

      {/* 第四區塊：特殊企劃 */}
      <section>
        <ChromeHeading className="text-2xl">Special Projects</ChromeHeading>
        <p className="mb-4 mt-1 text-xs text-deep-blue/50">特殊企劃</p>
        {!data.configured ? (
          <EmptyState>尚未連接資料庫。</EmptyState>
        ) : data.series.length === 0 ? (
          <EmptyState>
            目前還沒有已發佈的特殊企劃系列——例如「NewJeans〈How Sweet〉cover
            企劃」可以之後透過後台補充系列介紹、圖片與影片後發佈。
          </EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {data.series.map((s) => (
              <Link
                key={s.id}
                href={`/special-projects/${s.id}`}
                className="block rounded-xl border border-deep-blue/10 bg-white p-5 transition hover:border-ice-blue hover:shadow-md"
              >
                <p className="font-semibold text-deep-blue">{s.series_name}</p>
                {s.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-deep-blue/50">
                    {s.description}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
