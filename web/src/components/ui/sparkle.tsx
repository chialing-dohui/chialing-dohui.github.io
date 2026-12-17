/**
 * 星芒裝飾——直接使用設計稿提供的 design-reference/assets/star.svg，不另外繪製。
 * 用一般 <img> 而非 next/image：star.svg 只有 viewBox 沒有 width/height，
 * next/image 的最佳化服務無法判斷尺寸會回傳 400，純 <img> 直接讀取本機檔案沒有這個問題。
 */
export function Sparkle({ className = "", size = 20 }: { className?: string; size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/design/star.svg" alt="" width={size} height={size} aria-hidden="true" className={className} />
  );
}
