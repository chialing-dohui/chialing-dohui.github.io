import type { ElementType, ReactNode } from "react";

/**
 * 銀色金屬（Chrome）質感標題——對應 PROJECT_PLAN.md 第14.3節的設計規範。
 * 多層漸層模擬拉絲金屬的高光／暗部交錯。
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
      className={`bg-gradient-to-b from-chrome-dark via-white via-45% to-deep-blue bg-clip-text font-extrabold tracking-tight text-transparent ${className}`}
      style={{ WebkitTextStroke: "0.5px rgba(19,38,75,0.35)" }}
    >
      {children}
    </Tag>
  );
}
