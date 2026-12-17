"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { useAdminSession } from "@/lib/use-admin-session";

/**
 * 後台共用版型——完全是 Client Component，不依賴 Next.js middleware／伺服器端
 * cookie（GitHub Pages 純靜態主機沒有伺服器可以跑 middleware），所以這個
 * 版型連同整個 /admin 都會正常包含在部署到 GitHub Pages 的靜態檔案裡，
 * 您可以直接在正式網站上打開 /admin/ 使用後台，不需要本機開發環境。
 *
 * 這裡的「未登入導去登入頁」只是畫面體驗判斷；真正擋住未登入訪客的是
 * Supabase RLS（見 lib/use-admin-session.ts 的說明）。
 *
 * 視覺上刻意跟前台的 Y2K 風格完全脫鉤——後台是每天要用的管理工具，用簡潔、
 * 專業、淺灰底、白色內容卡片的一般後台介面風格，不套用前台的金屬背景/
 * 復古元素，兩邊只共用「深藍色」這個品牌色，不共用其他視覺語言。
 */
const NAV_ITEMS = [
  { href: "/admin", label: "後台總覽", icon: "📊" },
  { href: "/admin/works", label: "作品管理", icon: "🎬" },
  { href: "/admin/categories", label: "產業分類管理", icon: "🗂️" },
  { href: "/admin/content-types", label: "內容類型管理", icon: "🏷️" },
  { href: "/admin/clients", label: "業主管理", icon: "🤝" },
  { href: "/admin/profile", label: "個人品牌管理／ABOUT ME", icon: "👤" },
  { href: "/admin/settings", label: "網站設定", icon: "⚙️" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { status, email } = useAdminSession();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  // next.config.js 設定了 trailingSlash:true，靜態匯出後 usePathname() 會回傳
  // 帶斜線的 "/admin/login/"，直接比對 "/admin/login" 永遠不會相符。
  const normalizedPath = pathname.replace(/\/$/, "") || "/";
  const isLoginPage = normalizedPath === "/admin/login";

  useEffect(() => {
    if (status === "anon" && !isLoginPage) {
      router.replace("/admin/login");
    }
  }, [status, isLoginPage, router]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  if (status === "not-configured" || isLoginPage) {
    return <>{children}</>;
  }

  if (status === "loading" || status === "anon") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7] text-sm text-slate-500">
        確認登入狀態中...
      </div>
    );
  }

  const isActive = (href: string) => (href === "/admin" ? normalizedPath === "/admin" : normalizedPath.startsWith(href));

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-800">
      {/* 頂部列：手機版漢堡選單＋品牌字，桌機版品牌字＋返回網站/登出 */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 lg:hidden"
            aria-label="開啟選單"
          >
            ☰
          </button>
          <span className="text-base font-bold text-[#182569]">CHIALING+0 CMS</span>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span className="hidden sm:inline">{email}</span>
          <Link href="/" className="hover:text-[#182569] hover:underline">
            返回網站
          </Link>
          <span className="hover:text-[#182569]">
            <SignOutButton />
          </span>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1280px]">
        {/* 桌機版：固定左側導覽列 */}
        <aside className="sticky top-[57px] hidden h-[calc(100vh-57px)] w-60 shrink-0 border-r border-slate-200 bg-white lg:block">
          <nav className="flex flex-col gap-1 p-3">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                  isActive(item.href)
                    ? "bg-[#EEF1FB] font-bold text-[#182569]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-[#182569]"
                }`}
              >
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* 手機版：收合式選單（點漢堡展開，覆蓋在內容上方） */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-20 lg:hidden">
            <div className="absolute inset-0 bg-black/30" onClick={() => setMobileNavOpen(false)} />
            <nav className="absolute left-0 top-[57px] flex w-64 flex-col gap-1 border-r border-slate-200 bg-white p-3 shadow-xl">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                    isActive(item.href)
                      ? "bg-[#EEF1FB] font-bold text-[#182569]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#182569]"
                  }`}
                >
                  <span aria-hidden="true">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}

        <main className="min-w-0 flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
