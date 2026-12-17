import type { Metadata } from "next";
import Image from "next/image";
import { RetroWindow } from "@/components/ui/retro-window";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { getAllWorks, getWorkById } from "@/lib/works-data";
import { buildWorkVideoJsonLd } from "@/lib/seo";
import type { WorkOutcome } from "@/types/database";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  const { works } = await getAllWorks();
  return works.map((w) => ({ id: w.id }));
}

const OUTCOME_LABELS: Record<string, string> = {
  project_goal: "專案目標",
  creative_strategy: "創意策略",
  my_role: "我的負責工作",
  actual_result: "實際成效",
  highlight: "特殊亮點",
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const work = await getWorkById(id);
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

  const work = await getWorkById(id);
  if (!work) notFound();

  // 專案成果條列目前只有 Supabase 後台能編輯，本機備援資料沒有這份細節。
  let outcomeList: WorkOutcome[] = [];
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase.from("work_outcomes").select("*").eq("work_id", id).order("sort_order");
    outcomeList = (data ?? []) as WorkOutcome[];
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-5 py-10 sm:px-8">
      {work.cover_image_url && (
        <div className="relative mx-auto aspect-[9/16] w-full max-w-xs overflow-hidden rounded-lg border-2 border-deep-blue">
          <Image src={work.cover_image_url} alt={work.title} fill className="object-cover" />
        </div>
      )}

      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-black text-deep-blue sm:text-3xl">{work.title}</h1>
        <p className="font-mono text-sm text-deep-blue/60">
          {work.client_name} · {work.view_count.toLocaleString()} 次瀏覽
        </p>
        {work.summary && <p className="mx-auto max-w-xl text-sm text-deep-blue/80">{work.summary}</p>}
        <a
          href={work.video_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block rounded-full border-2 border-deep-blue bg-deep-blue px-5 py-2 text-sm font-bold text-white transition hover:opacity-90"
        >
          前往觀看原片 →
        </a>
      </div>

      {outcomeList.length > 0 && (
        <RetroWindow title="project_outcome.log">
          <div className="space-y-4">
            {outcomeList.map((o) => (
              <div key={o.id}>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-deep-blue/60">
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
