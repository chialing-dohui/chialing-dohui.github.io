import Link from "next/link";
import { StampCard } from "@/components/ui/stamp-frame";
import { contentTypeHref } from "@/lib/urls";
import type { ContentType } from "@/types/database";

/** 內容類型索引卡片——跟產業分類共用同一套復古郵票邊框，圖示改用簡潔深藍色符號（非彩色emoji）。 */
export function ContentTypeCard({ contentType }: { contentType: ContentType }) {
  return (
    <Link href={contentTypeHref(contentType.key)} className="block">
      <StampCard className="flex items-center gap-2 p-3 sm:gap-3 sm:p-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-deep-blue bg-ice-blue/50 text-base font-bold text-deep-blue sm:h-10 sm:w-10">
          {contentType.icon ?? "✦"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold leading-tight text-deep-blue">{contentType.name_zh}</span>
          <span className="block truncate font-mono text-[10px] text-deep-blue/50">{contentType.name_en}</span>
        </span>
      </StampCard>
    </Link>
  );
}
