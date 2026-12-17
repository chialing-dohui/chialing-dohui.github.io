/** 觀看數顯示格式——萬為單位，跟全站既有數字顯示慣例一致。 */
export function formatViewCount(n: number): string {
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}萬`;
  return n.toLocaleString();
}

/** 發布日期顯示格式，依後台設定的精度（年/月/日）決定要顯示到哪一級。 */
export function formatPublishedDate(publishedAt: string | null, precision: string | null): string | null {
  if (!publishedAt) return null;
  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return null;
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if (precision === "day") return `${year}年${month}月${day}日`;
  if (precision === "month") return `${year}年${month}月`;
  return `${year}年`;
}

const WEEKDAY_ZH = ["日", "一", "二", "三", "四", "五", "六"];

/**
 * 課程開課場次的日期顯示——固定 YYYY/MM/DD（星期X）格式，年份永遠完整顯示
 * （手機版也不省略）。星期用 UTC 錨定當天 0 點計算，只看日期本身的年/月/日，
 * 不受訪客瀏覽器所在時區影響（date 欄位本來就沒有時間/時區成分）。
 */
export function formatSessionDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const weekday = WEEKDAY_ZH[date.getUTCDay()];
  return `${y}/${String(m).padStart(2, "0")}/${String(d).padStart(2, "0")}（${weekday}）`;
}

/** 課程場次時間區間——24小時制，例如「13:00–17:00」。 */
export function formatSessionTimeRange(startTime: string, endTime: string): string {
  return `${startTime.slice(0, 5)}–${endTime.slice(0, 5)}`;
}
