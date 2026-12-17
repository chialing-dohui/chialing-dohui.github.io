import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

/**
 * 伺服器端用的 Supabase client（給 Server Component / Route Handler / Server Action 使用）。
 * 會從 cookie 讀取登入狀態，用來判斷目前訪客是不是已登入的管理者。
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component 裡無法寫入 cookie 是正常情況（例如純讀取頁面），
            // 只要有 middleware.ts 負責刷新 session 就沒問題，這裡可以安全忽略。
          }
        },
      },
    }
  );
}
