import type { ReactNode } from "react";

/**
 * 復古電腦視窗外框——Y2K 元素之一，刻意用低彩度的 chrome／ice-blue 色調
 * 取代傳統 macOS 紅黃綠三色，維持「簡約」而非「拼貼裝飾」的方向（14.3節）。
 */
export function RetroWindow({
  title,
  children,
  className = "",
  showTitleBar = true,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  /** 設為 false 時完全不渲染標題列（檔名文字＋左側三個裝飾圓點），只留卡片外框。 */
  showTitleBar?: boolean;
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-deep-blue/15 bg-white/70 shadow-chrome backdrop-blur-sm ${className}`}
    >
      {showTitleBar && (
        <div className="flex items-center gap-2 border-b border-deep-blue/10 bg-chrome-light/60 px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-chrome-dark/40" />
          <span className="h-2.5 w-2.5 rounded-full bg-ice-blue" />
          <span className="h-2.5 w-2.5 rounded-full bg-chrome" />
          {title && (
            <span className="ml-2 truncate font-mono text-[11px] uppercase tracking-wider text-deep-blue/40">
              {title}
            </span>
          )}
        </div>
      )}
      <div className="p-4 sm:p-6">{children}</div>
    </div>
  );
}
