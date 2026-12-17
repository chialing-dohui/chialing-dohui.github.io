import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";
import { RetroRankingWindow } from "@/components/ui/retro-ranking-window";
import { WorkCard } from "@/components/works/work-card";
import { getCategories, getCategoryByKey, getWorksByCategory } from "@/lib/works-data";
import { WORK_GRID_CLASS } from "@/lib/ui-constants";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  const { categories } = await getCategories();
  return categories.map((c) => ({ category: c.key }));
}

const CATEGORY_ICON: Record<string, string> = {
  film_media: "🎬",
  brand_commercial: "🛍️",
  personal_life: "📷",
  public_affairs: "📣",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: categoryKey } = await params;
  const { category } = await getCategoryByKey(categoryKey);
  if (!category) return {};
  return {
    title: category.display_name_short,
    description: `${category.display_name_full}分類作品`,
    alternates: { canonical: `/works/${category.key}` },
  };
}

/** 產業分類頁——與 ALL WORKS 共用同一套復古視窗視覺系統，不退化成純文字頁面。 */
export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categoryKey } = await params;
  const { category, source } = await getCategoryByKey(categoryKey);

  if (!category) notFound();

  const works = await getWorksByCategory(category, source);

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <RetroRankingWindow titleText={`${CATEGORY_ICON[category.key] ?? "✨"} ${category.display_name_full}`} titleAs="h1">
        {works.length === 0 ? (
          <EmptyState>這個分類目前還沒有已發佈的作品。</EmptyState>
        ) : (
          <div className={WORK_GRID_CLASS}>
            {works.map((work) => (
              <WorkCard key={work.id} work={work} category={category} />
            ))}
          </div>
        )}
      </RetroRankingWindow>
    </div>
  );
}
