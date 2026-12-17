/** 像素滑鼠游標裝飾——對應設計稿排行榜視窗右下角的像素游標。 */
export function PixelCursor({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" shapeRendering="crispEdges">
      <path
        d="M4 2h2v2h2v2h2v2h2v2h2v2h-4v2h-2v2H6v-2H4V2z"
        fill="#182569"
        stroke="#fff"
        strokeWidth="1"
      />
    </svg>
  );
}
