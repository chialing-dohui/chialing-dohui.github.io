import type { ElementType, ReactNode } from "react";

/**
 * 銀色金屬（Chrome）質感標題——對應 PROJECT_PLAN.md 第14.3節的設計規範。
 *
 * ⚠️ 這是 Phase 2 的「功能性佔位元件」，只先用 CSS 漸層做出基本的金屬感，
 * 讓本機預覽不是純白板。實際的字體、光澤細節、動態效果等正式視覺設計
 * 會在 Phase 3 依 design-reference/y2k-portfolio-reference.png 再精修。
 */
export function ChromeHeading({
  as: Tag = "h2",
  children,
  className = "",
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Tag
      className={`bg-gradient-to-b from-white via-chrome to-chrome-dark bg-clip-text font-extrabold tracking-tight text-transparent drop-shadow-sm ${className}`}
    >
      {children}
    </Tag>
  );
}
