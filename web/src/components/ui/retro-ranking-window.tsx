import type { ReactNode } from "react";
import { PixelCursor } from "./pixel-cursor";

/**
 * 復古電腦視窗——排行榜區塊外框，還原設計稿的多層外框堆疊、標題列
 * （最小化／最大化／關閉圖示）、以及右下角的像素游標裝飾。
 */
export function RetroRankingWindow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative">
      {/* 多層外框：模擬堆疊卡片的厚度感 */}
      <div
        className="absolute inset-0 rounded-xl border border-deep-blue/30 bg-white"
        style={{ transform: "translate(14px, 14px)" }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 rounded-xl border border-deep-blue/20 bg-white"
        style={{ transform: "translate(7px, 7px)" }}
        aria-hidden="true"
      />

      <div className="relative rounded-xl border-2 border-deep-blue bg-white shadow-[0_16px_40px_-16px_rgba(10,20,60,0.5)]">
        <div className="flex items-center justify-between gap-3 border-b-2 border-deep-blue bg-ice-blue/40 px-4 py-2.5">
          <h2 className="text-sm font-black italic uppercase tracking-wider text-deep-blue sm:text-base">{title}</h2>
          <div className="flex items-center gap-1.5">
            {["_", "□", "✕"].map((icon) => (
              <span
                key={icon}
                className="flex h-5 w-5 items-center justify-center rounded-sm border border-deep-blue text-[10px] font-bold leading-none text-deep-blue"
              >
                {icon}
              </span>
            ))}
          </div>
        </div>
        <div className="p-4 sm:p-6">{children}</div>

        <PixelCursor className="pointer-events-none absolute -bottom-3 -right-3 h-9 w-9 drop-shadow-[2px_2px_0_rgba(255,255,255,1)]" />
      </div>
    </div>
  );
}
