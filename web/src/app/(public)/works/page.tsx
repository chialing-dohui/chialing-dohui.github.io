import type { Metadata } from "next";
import { Suspense } from "react";
import { RetroRankingWindow } from "@/components/ui/retro-ranking-window";
import { WorksBrowser, WorksBrowserSkeleton } from "@/components/works/works-browser";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

const DESCRIPTION = "張嘉玲全站作品，可依產業、內容類型、業主搜尋與排序。";

export const metadata: Metadata = {
  title: "全部作品",
  description: DESCRIPTION,
  alternates: { canonical: "/works" },
  openGraph: { title: "全部作品｜張嘉玲", description: DESCRIPTION },
};

/**
 * 全站作品總覽——大型復古數位檔案瀏覽視窗，內含真正可操作的搜尋、產業篩選、
 * 內容類型篩選、業主篩選、排序，資料來自 <LiveDataProvider> 的即時資料。
 * 支援網址參數 ?industry=／?content=／?client=／?q=／?sort= 直接帶入篩選條件
 * ——這是 GitHub Pages 純靜態環境下，確保「後台新增的分類/業主也能連結過來
 * 不會404」的做法：/works/ 這個靜態頁面本身一定存在，只是用參數決定篩選。
 * <Suspense> 是 WorksBrowser 內部用到 useSearchParams() 時 Next.js 靜態匯出
 * 的硬性要求。
 */
export default function AllWorksPage() {
  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <RetroRankingWindow titleKey="works" titleAs="h1">
        <Suspense fallback={<WorksBrowserSkeleton />}>
          <WorksBrowser />
        </Suspense>
      </RetroRankingWindow>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "全部作品", path: "/works" },
        ])}
      />
    </div>
  );
}
