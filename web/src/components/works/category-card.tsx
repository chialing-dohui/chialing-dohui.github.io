import Link from "next/link";
import type { Category } from "@/types/database";

const CATEGORY_ICON: Record<string, string> = {
  film_media: "🎬",
  brand_commercial: "🛍️",
  personal_life: "🌿",
  public_affairs: "📢",
};

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/works/${category.key}`}
      className="group block rounded-xl border border-deep-blue/10 bg-white p-6 text-center transition hover:-translate-y-0.5 hover:border-ice-blue hover:shadow-chrome"
    >
      <span className="text-3xl">{CATEGORY_ICON[category.key] ?? "✨"}</span>
      <p className="mt-3 font-semibold text-deep-blue">{category.display_name_short}</p>
      <p className="mt-1 text-xs text-deep-blue/40">{category.display_name_full}</p>
    </Link>
  );
}
