/**
 * YouTube 官方公開的 oEmbed 端點（https://www.youtube.com/oembed），不需要
 * API Key／OAuth、官方支援、瀏覽器可直接呼叫（CORS友善），用來取得影片縮圖。
 *
 * Instagram 沒有對應的「免金鑰、官方支援」端點——Instagram oEmbed／Graph API
 * 需要 App Review 與 Access Token，在純靜態網站（沒有後端可以安全保管密鑰）
 * 上無法安全呼叫；為了不在前端暴露任何 Secret、也不使用不穩定的網頁爬蟲，
 * Instagram 封面目前仍然只能手動上傳，這是誠實的技術限制，不是尚未開發。
 */
export function extractYoutubeVideoId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === "youtu.be") return u.pathname.slice(1) || null;
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/shorts/")) return u.pathname.split("/")[2] ?? null;
      if (u.pathname === "/watch") return u.searchParams.get("v");
      if (u.pathname.startsWith("/embed/")) return u.pathname.split("/")[2] ?? null;
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchYoutubeThumbnailUrl(youtubeUrl: string): Promise<string> {
  const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(youtubeUrl)}&format=json`);
  if (!res.ok) {
    throw new Error(`YouTube oEmbed 回應 ${res.status}，可能是網址錯誤或影片不存在／已下架`);
  }
  const data = (await res.json()) as { thumbnail_url?: string };
  if (!data.thumbnail_url) throw new Error("YouTube oEmbed 沒有回傳縮圖網址");
  return data.thumbnail_url;
}
