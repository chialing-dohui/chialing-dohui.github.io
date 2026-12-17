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
