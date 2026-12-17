/** 像素風金屬星星——點綴用的 Y2K 小元素，適量使用，不做滿版裝飾。 */
export function PixelStar({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`inline-block h-4 w-4 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M7 0h2v5h5v2H9v5H7V7H2V5h5V0z"
        fill="currentColor"
      />
    </svg>
  );
}
