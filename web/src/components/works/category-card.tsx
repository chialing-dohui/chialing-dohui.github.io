import Link from "next/link";
import { StampCard } from "@/components/ui/stamp-frame";
import { categoryHref } from "@/lib/urls";
import { trackEvent } from "@/lib/analytics";
import type { Category } from "@/types/database";

const CATEGORY_ICON: Record<string, string> = {
  film_media: "🎬",
  brand_commercial: "🛍️",
  personal_life: "📷",
  public_affairs: "📣",
};

const CATEGORY_EN: Record<string, string> = {
  film_media: "Film & TV",
  brand_commercial: "Brand",
  personal_life: "Lifestyle",
  public_affairs: "Public Issue",
};

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={categoryHref(category.key)}
      className="block"
      onClick={() => trackEvent("category_click", { category: category.key, source: "home_browse" })}
    >
      <StampCard className="flex items-center gap-3 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-deep-blue bg-ice-blue/50 text-lg">
          {CATEGORY_ICON[category.key] ?? "✨"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold leading-snug text-deep-blue">{category.display_name_full}</span>
          <span className="block font-mono text-[11px] text-deep-blue/50">
            {CATEGORY_EN[category.key] ?? ""}
          </span>
        </span>
        <span className="font-mono text-deep-blue/60">→</span>
      </StampCard>
    </Link>
  );
}
