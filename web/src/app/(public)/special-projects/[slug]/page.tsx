import type { Metadata } from "next";
import Image from "next/image";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkCard } from "@/components/works/work-card";
import { WORK_GRID_CLASS } from "@/lib/ui-constants";
import { createPublicClient } from "@/lib/supabase/public-client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { getLocalSeriesWorks, getPublishedSeriesList, getSeriesById } from "@/lib/works-data";
import type { SeriesImage, Work } from "@/types/database";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  const { series } = await getPublishedSeriesList();
  return series.map((s) => ({ slug: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { series } = await getSeriesById(slug);
  if (!series) return {};
  return {
    title: series.series_name,
    description: series.description ?? `特殊企劃：${series.series_name}`,
    alternates: { canonical: `/special-projects/${series.id}` },
    openGraph: series.cover_image_url ? { images: [{ url: series.cover_image_url }] } : undefined,
  };
}

/**
 * 特殊企劃系列詳情頁（目前用 project_series.id 當 slug）。
 * 支援多支影片（works.series_id）＋多張額外圖片（series_images）。
 */
export default async function SpecialProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const { series, source } = await getSeriesById(slug);
  if (!series) notFound();

  let workList: Work[] = [];
  let imageList: SeriesImage[] = [];

  if (source === "supabase") {
    const supabase = createPublicClient();
    const [{ data: works }, { data: images }] = await Promise.all([
      supabase.from("works").select("*").eq("series_id", series.id).eq("status", "published"),
      supabase.from("series_images").select("*").eq("series_id", series.id).order("sort_order"),
    ]);
    workList = (works ?? []) as Work[];
    imageList = (images ?? []) as SeriesImage[];
  } else {
    workList = getLocalSeriesWorks(series.id);
    // 本機備援資料還沒有額外花絮圖片，待您之後在後台補充。
    if (isSupabaseConfigured()) {
      const supabase = createPublicClient();
      const { data: images } = await supabase
        .from("series_images")
        .select("*")
        .eq("series_id", series.id)
        .order("sort_order");
      imageList = (images ?? []) as SeriesImage[];
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-5 py-10 sm:px-8">
      <div className="space-y-2 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-deep-blue/60">Special Project</p>
        <h1 className="text-2xl font-black text-deep-blue sm:text-3xl">{series.series_name}</h1>
        {series.description && <p className="mx-auto max-w-xl text-sm text-deep-blue/70">{series.description}</p>}
      </div>

      <section>
        <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-deep-blue/50">系列影片</h2>
        {workList.length === 0 ? (
          <EmptyState>這個系列目前還沒有已發佈的影片。</EmptyState>
        ) : (
          <div className={WORK_GRID_CLASS}>
            {workList.map((w) => (
              <WorkCard key={w.id} work={w} />
            ))}
          </div>
        )}
      </section>

      {imageList.length > 0 && (
        <section>
          <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-deep-blue/50">花絮／幕後照片</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {imageList.map((img) => (
              <div key={img.id} className="relative aspect-square w-full overflow-hidden rounded-lg border-2 border-deep-blue">
                <Image src={img.image_url} alt={img.caption ?? series.series_name} fill className="object-cover" />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
