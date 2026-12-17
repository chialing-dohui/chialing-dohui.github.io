import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * 給 sitemap.ts 這類「不在 React request context 裡、不需要 cookies／登入狀態」
 * 的唯讀查詢用的輕量 client。呼叫前請自行先檢查 isSupabaseConfigured()。
 */
export function createPublicClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
