import { ChromeHeading } from "@/components/ui/chrome-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { Work, WorkOutcome } from "@/types/database";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

const OUTCOME_LABELS: Record<string, string> = {
  project_goal: "專案目標",
  creative_strategy: "創意策略",
  my_role: "我的負責工作",
  actual_result: "實際成效",
  highlight: "特殊亮點",
};

/** 作品詳情頁（/work/[id]）—— Phase 2 功能性佔位版本，正式版型留待 Phase 3。 */
export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-10">
        <EmptyState>尚未連接 Supabase 資料庫，請先完成 supabase/README.md 的設定步驟。</EmptyState>
      </div>
    );
  }

  const supabase = await createClient();

  const { data: work } = await supabase
    .from("works")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle<Work>();

  if (!work) notFound();

  const { data: outcomes } = await supabase
    .from("work_outcomes")
    .select("*")
    .eq("work_id", id)
    .order("sort_order");

  const outcomeList = (outcomes ?? []) as WorkOutcome[];

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-10">
      <ChromeHeading as="h1" className="text-3xl">
        {work.title}
      </ChromeHeading>
      <p className="text-sm text-deep-blue/60">
        {work.client_name} · {work.view_count.toLocaleString()} 次瀏覽
      </p>
      {work.summary && <p className="text-sm text-deep-blue/80">{work.summary}</p>}
      <a
        href={work.video_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block rounded-full bg-deep-blue px-5 py-2 text-sm font-semibold text-white"
      >
        前往觀看原片 →
      </a>

      {outcomeList.length > 0 && (
        <div className="space-y-3 border-t border-deep-blue/10 pt-6">
          <ChromeHeading className="text-lg">專案成果</ChromeHeading>
          {outcomeList.map((o) => (
            <div key={o.id}>
              <p className="text-xs font-semibold text-chrome-dark">
                {OUTCOME_LABELS[o.category] ?? o.category}
              </p>
              <p className="text-sm text-deep-blue/80">{o.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
