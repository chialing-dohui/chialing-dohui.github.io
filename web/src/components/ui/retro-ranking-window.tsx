import type { ReactNode } from "react";
import { PixelCursor } from "./pixel-cursor";
import { SectionTitle, type TitleKey } from "./section-title";

type TitleProp = { titleKey: TitleKey; titleText?: never } | { titleKey?: never; titleText: string };

/**
 * 復古電腦視窗——排行榜／作品總覽／分類頁／業主頁共用的外框，還原設計稿的
 * 多層外框堆疊、標題列（最小化／最大化／關閉圖示）、右下角像素游標裝飾。
 *
 * 固定的九組大標題一律用 `titleKey` 走圖片（design-reference/assets/titles/）；
 * 分類名稱／業主名稱是真正可編輯、沒有對應圖片素材的動態文字，用 `titleText`
 * 走同一套深藍粗斜體網頁字體樣式，視覺上維持一致，但不假裝成同一張圖片。
 */
export function RetroRankingWindow({
  titleAs = "h2",
  children,
  ...titleProp
}: TitleProp & {
  titleAs?: "h1" | "h2";
  children: ReactNode;
}) {
  const Tag = titleAs;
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
          {titleProp.titleKey ? (
            <SectionTitle as={Tag} titleKey={titleProp.titleKey} />
          ) : (
            <Tag className="truncate text-base font-black italic uppercase tracking-tight text-deep-blue sm:text-lg">
              {titleProp.titleText}
            </Tag>
          )}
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
