/**
 * YouTube Data API v3（videos.list, part=statistics）——這是唯一能真正取得
 * YouTube 觀看數的官方API，跟 youtube-oembed.ts 的 oEmbed 端點不同
 * （oEmbed 只有標題/縮圖，沒有觀看數)。這支API需要一把 API Key。
 *
 * 這把 Key 不是「密鑰」等級的機密——Google 官方設計上就是讓它被放進瀏覽器端
 * 程式碼，安全機制是在 Google Cloud Console 把這把 Key 限制成「只能從
 * 您的網站網域呼叫」（HTTP referrer 限制），不是隱藏它。跟 Supabase的
 * service_role key／Instagram access token 這種「一旦外流就能全權操作」
 * 的密鑰完全不是同一回事。
 *
 * 設定方式（您自己的 Google Cloud 帳號，不需要我代為申請）：
 *   1. https://console.cloud.google.com/ 建立專案 → 啟用「YouTube Data API v3」。
 *   2. 建立憑證 → API 金鑰 → 編輯金鑰，「應用程式限制」選「HTTP referrer」，
 *      只允許 https://chialing-dohui.github.io/* 這個網域呼叫。
 *   3. 把這把金鑰填進 web/.env.local 的 NEXT_PUBLIC_YOUTUBE_API_KEY，
 *      並同樣加進 GitHub Actions 的 Repository Secrets，讓正式部署也能用到。
 *
 * 在沒有設定這把金鑰之前，YouTube 觀看數只能手動輸入——這是誠實的狀態，
 * 不會假裝已經串接。
 */
export function isYoutubeApiConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_YOUTUBE_API_KEY);
}

export async function fetchYoutubeViewCount(videoId: string): Promise<number> {
  const apiKey = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error("尚未設定 NEXT_PUBLIC_YOUTUBE_API_KEY，請先完成 YouTube Data API 金鑰設定。");
  }
  const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${encodeURIComponent(videoId)}&key=${apiKey}`;
  const res = await fetch(url);
  const body = await res.json();
  if (!res.ok) {
    const reason = body?.error?.message ?? `HTTP ${res.status}`;
    throw new Error(`YouTube API 回應錯誤：${reason}`);
  }
  const stats = body?.items?.[0]?.statistics;
  if (!stats || stats.viewCount === undefined) {
    throw new Error("找不到這支影片的觀看數資料，可能是影片已下架或網址錯誤。");
  }
  return Number(stats.viewCount);
}
