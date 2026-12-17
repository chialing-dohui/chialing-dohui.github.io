"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";

/**
 * 瀏覽器端用的 Supabase client（給 Client Component 使用）。
 *
 * 需要 .env.local 設定好 NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY
 * 才能真正連上資料庫；尚未設定前，呼叫端應自行處理 catch 或顯示「尚未設定」訊息，
 * 不要讓整個頁面因此白屏崩潰（見 supabase-is-configured.ts）。
 */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
  );
}
