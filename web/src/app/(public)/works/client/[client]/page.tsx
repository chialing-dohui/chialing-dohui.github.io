import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { RetroRankingWindow } from "@/components/ui/retro-ranking-window";
import { WorkCard } from "@/components/works/work-card";
import { getCategories, getClients, getWorksByClient } from "@/lib/works-data";
import { WORK_GRID_CLASS } from "@/lib/ui-constants";
import type { Category } from "@/types/database";

export async function generateStaticParams() {
  const { clients } = await getClients();
  return clients.map((c) => ({ client: c.name }));
}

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

/**
 * 業主作品頁——「BROWSE BY CLIENT」索引卡片點擊後的目的地，與分類頁／作品總覽
 * 共用同一套復古視窗視覺系統，不退化成純文字頁面。
 */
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
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <RetroRankingWindow titleText={`CLIENT · ${clientName}`} titleAs="h1">
        <p className="mb-4 font-mono text-xs text-deep-blue/50">{works.length} 支合作作品</p>
        {works.length === 0 ? (
          <EmptyState>這個業主目前還沒有已發佈的作品。</EmptyState>
        ) : (
          <div className={WORK_GRID_CLASS}>
            {works.map((work) => (
              <WorkCard
                key={work.id}
                work={work}
                category={work.category_id ? categoryById.get(work.category_id) : undefined}
              />
            ))}
          </div>
        )}
      </RetroRankingWindow>
    </div>
  );
}
