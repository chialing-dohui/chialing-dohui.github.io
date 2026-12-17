import Link from "next/link";
import { StampCard } from "@/components/ui/stamp-frame";
import { contentTypeHref } from "@/lib/urls";
import { trackEvent } from "@/lib/analytics";
import type { ContentType } from "@/types/database";

/**
 * 內容類型索引卡片——跟產業分類（CategoryCard）共用同一套復古郵票邊框，尺寸、
 * 圖示比例、文字層級與箭頭樣式都刻意對齊 CategoryCard，只有圖示本身改用簡潔
 * 深藍色符號（非彩色emoji）。
 */
export function ContentTypeCard({ contentType }: { contentType: ContentType }) {
  return (
    <Link
      href={contentTypeHref(contentType.key)}
      className="block"
      onClick={() => trackEvent("content_type_click", { content_type: contentType.key, source: "home_browse" })}
    >
      <StampCard className="flex items-center gap-3 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-deep-blue bg-ice-blue/50 text-lg text-deep-blue">
          {contentType.icon ?? "✦"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold text-deep-blue">{contentType.name_zh}</span>
          <span className="block truncate font-mono text-[11px] text-deep-blue/50">{contentType.name_en}</span>
        </span>
        <span className="font-mono text-deep-blue/60">→</span>
      </StampCard>
    </Link>
  );
}
