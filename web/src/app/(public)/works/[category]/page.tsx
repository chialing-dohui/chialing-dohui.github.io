import type { Metadata } from "next";
import { ChromeHeading } from "@/components/ui/chrome-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkCard } from "@/components/works/work-card";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { Category, Work } from "@/types/database";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

const CATEGORY_ICON: Record<string, string> = {
  film_media: "🎬",
  brand_commercial: "🛍️",
  personal_life: "🌿",
  public_affairs: "📢",
};

async function getCategory(categoryKey: string) {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("*").eq("key", categoryKey).maybeSingle<Category>();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: categoryKey } = await params;
  const category = await getCategory(categoryKey);
  if (!category) return {};
  return {
    title: category.display_name_short,
    description: `${category.display_name_full}分類作品`,
    alternates: { canonical: `/works/${category.key}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categoryKey } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-10">
        <ChromeHeading className="text-2xl">分類：{categoryKey}</ChromeHeading>
        <EmptyState>尚未連接 Supabase 資料庫，請先完成 supabase/README.md 的設定步驟。</EmptyState>
      </div>
    );
  }

  const supabase = await createClient();

  const { data: category } = await supabase
    .from("categories")
    .select("*")
    .eq("key", categoryKey)
    .maybeSingle<Category>();

  if (!category) notFound();

  const { data: works } = await supabase
    .from("works")
    .select("*")
    .eq("status", "published")
    .eq("category_id", category.id)
    .order("view_count", { ascending: false });

  const workList = (works ?? []) as Work[];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-5 py-10">
      <div className="space-y-1 text-center sm:text-left">
        <span className="text-4xl">{CATEGORY_ICON[category.key] ?? "✨"}</span>
        <ChromeHeading as="h1" className="text-3xl">
          {category.display_name_short}
        </ChromeHeading>
        <p className="text-xs text-deep-blue/50">{category.display_name_full}</p>
      </div>
      {workList.length === 0 ? (
        <EmptyState>這個分類目前還沒有已發佈的作品。</EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {workList.map((work) => (
            <WorkCard key={work.id} work={work} />
          ))}
        </div>
      )}
    </div>
  );
}
