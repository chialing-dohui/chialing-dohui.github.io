import type { Metadata } from "next";
import { WorkCard } from "@/components/works/work-card";
import { getCategories, getRankedWorks } from "@/lib/works-data";
import type { Category } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "全部作品",
  description: "張嘉玲全站作品，依瀏覽數排序。",
  alternates: { canonical: "/works" },
};

/** 全站作品總覽（依瀏覽數排序）—— Reels 排行榜「全站 Top 10 →」與「更多作品 →」的目的地。 */
export default async function AllWorksPage() {
  const [{ works }, { categories }] = await Promise.all([getRankedWorks(50), getCategories()]);
  const categoryLabel = new Map(categories.map((c: Category) => [c.id, c.display_name_full]));

  return (
    <div className="mx-auto max-w-6xl space-y-2 px-5 py-10 sm:px-8">
      <h1 className="text-2xl font-black uppercase tracking-tight text-deep-blue sm:text-3xl">全部作品</h1>
      <p className="mb-6 text-xs text-deep-blue/50">依瀏覽數排序</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
        {works.map((work, i) => (
          <WorkCard
            key={work.id}
            work={work}
            rank={i + 1}
            categoryLabel={work.category_id ? categoryLabel.get(work.category_id) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
