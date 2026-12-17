import { ChromeHeading } from "@/components/ui/chrome-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkCard } from "@/components/works/work-card";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { Category, Work } from "@/types/database";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

/** 分類列表頁（/works/[category]）—— Phase 2 功能性佔位版本，正式版型留待 Phase 3。 */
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
    <div className="mx-auto max-w-6xl space-y-2 px-5 py-10">
      <ChromeHeading className="text-2xl">{category.display_name_short}</ChromeHeading>
      <p className="mb-6 text-xs text-deep-blue/50">{category.display_name_full}</p>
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
