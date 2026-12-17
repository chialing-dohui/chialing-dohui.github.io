import type { Metadata } from "next";
import { RetroRankingWindow } from "@/components/ui/retro-ranking-window";
import { WorksBrowser } from "@/components/works/works-browser";
import { getAllWorks, getCategories, getClients } from "@/lib/works-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "全部作品",
  description: "張嘉玲全站作品，可依分類、業主搜尋與排序。",
  alternates: { canonical: "/works" },
};

/**
 * 全站作品總覽——大型復古數位檔案瀏覽視窗（沿用 RetroRankingWindow 的多層外框／
 * 標題列／像素游標），內含真正可操作的搜尋、分類篩選、業主篩選、排序。
 * 也是 Reels 排行榜「全站 Top 10 →」與「更多作品 →」的目的地。
 */
export default async function AllWorksPage() {
  const [{ works }, { categories }, { clients }] = await Promise.all([
    getAllWorks(),
    getCategories(),
    getClients(),
  ]);

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <RetroRankingWindow titleKey="works" titleAs="h1">
        <WorksBrowser works={works} categories={categories} clientNames={clients.map((c) => c.name)} />
      </RetroRankingWindow>
    </div>
  );
}
