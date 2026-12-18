import Link from "next/link";
import { StampCard } from "@/components/ui/stamp-frame";
import { categoryHref } from "@/lib/urls";
import { trackEvent } from "@/lib/analytics";
import { BROWSE_CARD_BODY_CLASS, BROWSE_CARD_LINK_CLASS } from "@/lib/ui-constants";
import type { Category } from "@/types/database";

const CATEGORY_EN: Record<string, string> = {
  film_media: "Film & TV",
  brand_commercial: "Brand",
  personal_life: "Lifestyle",
  public_affairs: "Public Issue",
};

/**
 * 產業分類索引卡片——跟內容類型／業主卡片共用同一套淺色底色識別系統
 * （藍／杏橘／紫，配色與作品卡片上的分類標籤一致），不再用 emoji 圖示。
 */
export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={categoryHref(category.key)}
      className={BROWSE_CARD_LINK_CLASS}
      onClick={() => trackEvent("category_click", { category: category.key, source: "home_browse" })}
    >
      <StampCard className="h-full border border-[#202D73]/20 bg-[#DCE7FA] hover:shadow-[0_12px_28px_-12px_rgba(32,45,115,0.35)]">
        <div className={`${BROWSE_CARD_BODY_CLASS} gap-0.5 p-2.5 sm:gap-3 sm:p-4`}>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold leading-snug text-deep-blue sm:text-base">
              {category.display_name_full}
            </span>
            <span className="block font-mono text-[11px] text-deep-blue/50">
              {CATEGORY_EN[category.key] ?? ""}
            </span>
          </span>
          <span className="shrink-0 text-[11px] font-mono text-deep-blue/60 sm:text-base">→</span>
        </div>
      </StampCard>
    </Link>
  );
}
