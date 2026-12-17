import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RetroRankingWindow } from "@/components/ui/retro-ranking-window";
import { WorksBrowser, WorksBrowserSkeleton } from "@/components/works/works-browser";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getClients, getWorksByClient } from "@/lib/works-data";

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
 * 共用同一套 WorksBrowser（真正可交叉篩選、讀取即時資料），進來時預先選好這個
 * 業主，使用者仍可以再疊加產業／內容類型／關鍵字等條件。
 *
 * 這裡的 notFound() 判斷用的是「建置當下」的資料，只影響這個路徑型網址本身
 * 存不存在；後台新增的業主，一律也能透過 /works/?client=業主名稱 這個一定
 * 存在的靜態頁面＋網址參數瀏覽，不受建置時間點影響（見 PROJECT_PLAN.md 架構說明）。
 */
export default async function ClientWorksPage({
  params,
}: {
  params: Promise<{ client: string }>;
}) {
  const clientName = decodeURIComponent((await params).client);
  const { works: clientWorks } = await getWorksByClient(clientName);

  if (clientWorks.length === 0) notFound();

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <Link href="/works" className="mb-4 inline-block font-mono text-xs font-bold text-deep-blue hover:underline">
        ← 返回作品集
      </Link>
      <RetroRankingWindow titleText={`CLIENT · ${clientName}`} titleAs="h1">
        <Suspense fallback={<WorksBrowserSkeleton />}>
          <WorksBrowser initialClientName={clientName} />
        </Suspense>
      </RetroRankingWindow>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "全部作品", path: "/works" },
          { name: clientName, path: `/works/client/${encodeURIComponent(clientName)}` },
        ])}
      />
    </div>
  );
}
