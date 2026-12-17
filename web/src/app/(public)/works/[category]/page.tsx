import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkCard } from "@/components/works/work-card";
import { getCategoryByKey, getWorksByCategory } from "@/lib/works-data";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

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
    <div className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-8">
      <div className="space-y-1 text-center sm:text-left">
        <span className="text-4xl">{CATEGORY_ICON[category.key] ?? "✨"}</span>
        <h1 className="text-2xl font-black uppercase tracking-tight text-deep-blue sm:text-3xl">
          {category.display_name_short}
        </h1>
        <p className="text-xs text-deep-blue/50">{category.display_name_full}</p>
      </div>
      {works.length === 0 ? (
        <EmptyState>這個分類目前還沒有已發佈的作品。</EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
          {works.map((work) => (
            <WorkCard key={work.id} work={work} categoryLabel={category.display_name_full} />
          ))}
        </div>
      )}
    </div>
  );
}
