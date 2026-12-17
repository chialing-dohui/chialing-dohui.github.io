"use client";

import { useEffect } from "react";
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
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { status, email } = useAdminSession();
  const router = useRouter();
  const pathname = usePathname();
  // next.config.js 設定了 trailingSlash:true，靜態匯出後 usePathname() 會回傳
  // 帶斜線的 "/admin/login/"，直接比對 "/admin/login" 永遠不會相符。
  const isLoginPage = pathname.replace(/\/$/, "") === "/admin/login";

  useEffect(() => {
    if (status === "anon" && !isLoginPage) {
      router.replace("/admin/login");
    }
  }, [status, isLoginPage, router]);

  if (status === "not-configured" || isLoginPage) {
    return <>{children}</>;
  }

  if (status === "loading" || status === "anon") {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-deep-blue/50">
        確認登入狀態中...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mist-white">
      <header className="flex items-center justify-between border-b border-deep-blue/10 bg-white px-5 py-3">
        <nav className="flex flex-wrap gap-4 text-sm">
          <Link href="/admin" className="font-bold text-deep-blue">
            後台首頁
          </Link>
          <Link href="/admin/works" className="text-deep-blue/60 hover:text-deep-blue">
            作品管理
          </Link>
          <Link href="/admin/content-types" className="text-deep-blue/60 hover:text-deep-blue">
            內容類型管理
          </Link>
          <Link href="/admin/clients" className="text-deep-blue/60 hover:text-deep-blue">
            業主管理
          </Link>
          <Link href="/admin/series" className="text-deep-blue/60 hover:text-deep-blue">
            特殊企劃系列
          </Link>
          <Link href="/admin/profile" className="text-deep-blue/60 hover:text-deep-blue">
            個人品牌管理／ABOUT ME
          </Link>
          <Link href="/admin/settings" className="text-deep-blue/60 hover:text-deep-blue">
            網站設定
          </Link>
        </nav>
        <div className="flex items-center gap-3 text-xs text-deep-blue/50">
          <span>{email}</span>
          <SignOutButton />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">{children}</main>
    </div>
  );
}
