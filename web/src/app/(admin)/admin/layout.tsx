import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { SignOutButton } from "@/components/admin/sign-out-button";

/**
 * 後台共用版型。實際的「未登入擋下來」邏輯在 src/middleware.ts（整個 /admin
 * 路徑都會檢查），這裡只負責顯示後台導覽列跟登出按鈕。
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const user = configured ? (await (await createClient()).auth.getUser()).data.user : null;

  if (!user) {
    // 未登入（或尚未設定 Supabase）：直接顯示內容（此時應該是 /admin/login 頁面）
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-mist-white">
      <header className="flex items-center justify-between border-b border-deep-blue/10 bg-white px-5 py-3">
        <nav className="flex gap-4 text-sm">
          <Link href="/admin" className="font-bold text-deep-blue">
            後台首頁
          </Link>
          <Link href="/admin/works" className="text-deep-blue/60 hover:text-deep-blue">
            作品管理
          </Link>
          <Link href="/admin/series" className="text-deep-blue/60 hover:text-deep-blue">
            特殊企劃系列
          </Link>
        </nav>
        <div className="flex items-center gap-3 text-xs text-deep-blue/50">
          <span>{user.email}</span>
          <SignOutButton />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">{children}</main>
    </div>
  );
}
