import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkCard } from "@/components/works/work-card";
import { getCategories, getWorksByClient } from "@/lib/works-data";
import { WORK_GRID_CLASS } from "@/lib/ui-constants";
import type { Category } from "@/types/database";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ client: string }>;
}): Promise<Metadata> {
  const clientName = decodeURIComponent((await params).client);
  return {
    title: `${clientName}｜合作作品`,
    description: `張嘉玲與 ${clientName} 合作的短影音作品`,
    alternates: { canonical: `/works/client/${encodeURIComponent(clientName)}` },
  };
}

/** 業主作品頁——「BROWSE BY CLIENT」索引卡片點擊後的目的地。 */
export default async function ClientWorksPage({
  params,
}: {
  params: Promise<{ client: string }>;
}) {
  const clientName = decodeURIComponent((await params).client);
  const [{ works }, { categories }] = await Promise.all([getWorksByClient(clientName), getCategories()]);

  if (works.length === 0) notFound();

  const categoryById = new Map(categories.map((c: Category) => [c.id, c]));

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-8">
      <div className="space-y-1 text-center sm:text-left">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#62418A]">Client</p>
        <h1 className="text-2xl font-black uppercase tracking-tight text-deep-blue sm:text-3xl">{clientName}</h1>
        <p className="text-xs text-deep-blue/50">{works.length} 支合作作品</p>
      </div>
      {works.length === 0 ? (
        <EmptyState>這個業主目前還沒有已發佈的作品。</EmptyState>
      ) : (
        <div className={WORK_GRID_CLASS}>
          {works.map((work) => (
            <WorkCard key={work.id} work={work} category={work.category_id ? categoryById.get(work.category_id) : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}
