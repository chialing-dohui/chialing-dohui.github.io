import type { Metadata } from "next";
import { SectionTitle } from "@/components/ui/section-title";
import { WorkCard } from "@/components/works/work-card";
import { getAllWorks, getCategories } from "@/lib/works-data";
import { WORK_GRID_CLASS } from "@/lib/ui-constants";
import type { Category } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "全部作品",
  description: "張嘉玲全站作品，依瀏覽數排序。",
  alternates: { canonical: "/works" },
};

/** 全站作品總覽（依瀏覽數排序）—— Reels 排行榜「全站 Top 10 →」與「更多作品 →」的目的地。 */
export default async function AllWorksPage() {
  const [{ works }, { categories }] = await Promise.all([getAllWorks(), getCategories()]);
  const categoryById = new Map(categories.map((c: Category) => [c.id, c]));

  return (
    <div className="mx-auto max-w-6xl space-y-2 px-5 py-10 sm:px-8">
      <SectionTitle as="h1" text="ALL WORKS" className="text-2xl sm:text-3xl" />
      <p className="mb-6 text-xs text-deep-blue/50">依瀏覽數排序</p>
      <div className={WORK_GRID_CLASS}>
        {works.map((work, i) => (
          <WorkCard
            key={work.id}
            work={work}
            rank={i + 1}
            category={work.category_id ? categoryById.get(work.category_id) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
