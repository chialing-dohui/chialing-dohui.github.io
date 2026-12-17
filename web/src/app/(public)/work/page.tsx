import type { Metadata } from "next";
import { WorkByQueryClient } from "./work-by-query-client";

/**
 * 作品詳情頁的「永遠不會404」版本——網址是 /work/?id=作品ID。
 *
 * GitHub Pages 是純靜態主機：新增一個在「上次部署之後」才發布的作品，
 * 不會有對應的 /work/新作品ID/ 這個路徑（那需要重新建置才能產生）。
 * 但 /work/ 這個靜態頁面本身一定存在（查詢字串不影響伺服器要回傳哪個檔案），
 * 所以後台「複製作品連結」一律給這個網址，保證剛發布的新作品也能直接開啟、
 * 重新整理也不會404——內容由 <WorkDetailView> 在瀏覽器裡即時向 Supabase 讀取。
 *
 * SEO取捨：這個網址沒有辦法有「這支作品專屬」的 OG 分享預覽圖或 meta
 * 描述（社群平台的連結預覽機、搜尋引擎讀的是伺服器回傳當下、尚未執行
 * JavaScript 的 HTML，無法得知查詢字串對應哪支作品），不同作品的
 * ?id= 網址在爬蟲眼中內容幾乎相同，標成 noindex 避免被當成重複／空洞內容。
 * 已經存在於上次建置的作品，一律也有 /work/作品ID/ 這個有完整 OG 標籤、
 * 可以被索引的網址可以分享——見 /work/[id]/page.tsx。
 */
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function WorkByQueryPage() {
  return <WorkByQueryClient />;
}
