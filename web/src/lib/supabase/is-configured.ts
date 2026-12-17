/**
 * 在還沒有建立 Supabase 專案、.env.local 還是空的時候，
 * 讓頁面可以優雅地顯示「尚未設定」，而不是直接連線失敗、整頁白屏。
 *
 * 等您依照 supabase/README.md 設定好 .env.local 後，這裡會自動回傳 true。
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && anonKey && !url.includes("your-project-id"));
}
