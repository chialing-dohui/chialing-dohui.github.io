import type { Metadata } from "next";

/**
 * 整個 (admin) 路由群組共用的 noindex 設定——雙重保險：根目錄 robots.ts
 * 已經用 robots.txt 的 disallow 規則請搜尋引擎不要爬 /admin，這裡再補上
 * 真正的 <meta name="robots" content="noindex">，避免後台頁面萬一被其他
 * 網站連結到，仍然出現在搜尋結果裡（robots.txt 只能阻止「爬取」，不保證
 * 「不收錄」）。這個檔案本身是伺服器元件（admin/layout.tsx 底下才是真正
 * 的登入/選單用戶端元件），純粹只是用來掛 metadata。
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
