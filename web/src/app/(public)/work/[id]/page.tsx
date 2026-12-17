import type { Metadata } from "next";
import Image from "next/image";
import { ChromeHeading } from "@/components/ui/chrome-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { RetroWindow } from "@/components/ui/retro-window";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { buildWorkVideoJsonLd } from "@/lib/seo";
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

async function getWork(id: string) {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("works").select("*").eq("id", id).eq("status", "published").maybeSingle<Work>();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const work = await getWork(id);
  if (!work) return {};
  return {
    title: work.title,
    description: work.summary ?? `${work.client_name ?? ""} 合作作品：${work.title}`,
    alternates: { canonical: `/work/${work.id}` },
    openGraph: work.cover_image_url ? { images: [{ url: work.cover_image_url }] } : undefined,
  };
}

export default async function WorkDetailPage({ params }: { params: Promise<{ id: string }> }) {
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

  const { data: outcomes } = await supabase.from("work_outcomes").select("*").eq("work_id", id).order("sort_order");

  const outcomeList = (outcomes ?? []) as WorkOutcome[];

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-5 py-10">
      {work.cover_image_url && (
        <div className="relative mx-auto aspect-[9/16] w-full max-w-xs overflow-hidden rounded-xl shadow-chrome">
          <Image src={work.cover_image_url} alt={work.title} fill className="object-cover" />
        </div>
      )}

      <div className="space-y-2 text-center">
        <ChromeHeading as="h1" className="text-3xl">
          {work.title}
        </ChromeHeading>
        <p className="font-mono text-sm text-deep-blue/60">
          {work.client_name} · {work.view_count.toLocaleString()} 次瀏覽
        </p>
        {work.summary && <p className="mx-auto max-w-xl text-sm text-deep-blue/80">{work.summary}</p>}
        <a
          href={work.video_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block rounded-full bg-deep-blue px-5 py-2 text-sm font-semibold text-white shadow-chrome transition hover:opacity-90"
        >
          前往觀看原片 →
        </a>
      </div>

      {outcomeList.length > 0 && (
        <RetroWindow title="project_outcome.log">
          <div className="space-y-4">
            {outcomeList.map((o) => (
              <div key={o.id}>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-chrome-dark">
                  {OUTCOME_LABELS[o.category] ?? o.category}
                </p>
                <p className="text-sm text-deep-blue/80">{o.content}</p>
              </div>
            ))}
          </div>
        </RetroWindow>
      )}

      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWorkVideoJsonLd(work)) }}
      />
    </div>
  );
}
