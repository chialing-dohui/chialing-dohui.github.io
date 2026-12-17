import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RetroRankingWindow } from "@/components/ui/retro-ranking-window";
import { WorksBrowser, WorksBrowserSkeleton } from "@/components/works/works-browser";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getCategories, getCategoryByKey } from "@/lib/works-data";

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

/**
 * 產業分類頁——與 ALL WORKS 共用同一套 WorksBrowser（真正可交叉篩選、讀取即時資料），
 * 進來時預先選好這個產業，使用者仍可以再疊加內容類型／業主／關鍵字等條件。
 * 四大產業分類固定不太會新增，所以維持用路徑（而非只靠查詢參數）產生這幾個頁面。
 */
export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categoryKey } = await params;
  const { category } = await getCategoryByKey(categoryKey);

  if (!category) notFound();

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <Link href="/works" className="mb-4 inline-block font-mono text-xs font-bold text-deep-blue hover:underline">
        ← 返回作品集
      </Link>
      <RetroRankingWindow titleText={`${CATEGORY_ICON[category.key] ?? "✨"} ${category.display_name_full}`} titleAs="h1">
        <Suspense fallback={<WorksBrowserSkeleton />}>
          <WorksBrowser initialCategoryKey={category.key} />
        </Suspense>
      </RetroRankingWindow>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "全部作品", path: "/works" },
          { name: category.display_name_full, path: `/works/${category.key}` },
        ])}
      />
    </div>
  );
}
