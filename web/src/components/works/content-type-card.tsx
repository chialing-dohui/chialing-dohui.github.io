import Link from "next/link";
import { StampCard } from "@/components/ui/stamp-frame";
import { contentTypeHref } from "@/lib/urls";
import { trackEvent } from "@/lib/analytics";
import { BROWSE_CARD_BODY_CLASS, BROWSE_CARD_LINK_CLASS } from "@/lib/ui-constants";
import type { ContentType } from "@/types/database";

/**
 * 內容類型索引卡片——跟產業分類（CategoryCard）共用同一套復古郵票邊框與
 * 排版比例，底色改用淺杏橘色（跟作品卡片上的內容類型標籤同色系），不再用
 * emoji／符號圖示。
 */
export function ContentTypeCard({ contentType }: { contentType: ContentType }) {
  return (
    <Link
      href={contentTypeHref(contentType.key)}
      className={BROWSE_CARD_LINK_CLASS}
      onClick={() => trackEvent("content_type_click", { content_type: contentType.key, source: "home_browse" })}
    >
      <StampCard className="h-full border border-[#8A4B0F]/20 bg-[#FBE7D2] hover:shadow-[0_12px_28px_-12px_rgba(138,75,15,0.35)]">
        <div className={`${BROWSE_CARD_BODY_CLASS} gap-0.5 p-2.5 sm:gap-3 sm:p-4`}>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold leading-snug text-deep-blue sm:text-base">
              {contentType.name_zh}
            </span>
            <span className="block font-mono text-[11px] leading-snug text-deep-blue/50">{contentType.name_en}</span>
          </span>
          <span className="shrink-0 text-[11px] font-mono text-deep-blue/60 sm:text-base">→</span>
        </div>
      </StampCard>
    </Link>
  );
}
