import type { Metadata } from "next";
import Image from "next/image";
import { ChromeHeading } from "@/components/ui/chrome-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkCard } from "@/components/works/work-card";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { ProjectSeries, SeriesImage, Work } from "@/types/database";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

async function getSeries(id: string) {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("project_series")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle<ProjectSeries>();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const series = await getSeries(slug);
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

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-10">
        <EmptyState>尚未連接 Supabase 資料庫，請先完成 supabase/README.md 的設定步驟。</EmptyState>
      </div>
    );
  }

  const supabase = await createClient();

  const { data: series } = await supabase
    .from("project_series")
    .select("*")
    .eq("id", slug)
    .eq("status", "published")
    .maybeSingle<ProjectSeries>();

  if (!series) notFound();

  const [{ data: works }, { data: images }] = await Promise.all([
    supabase.from("works").select("*").eq("series_id", series.id).eq("status", "published"),
    supabase.from("series_images").select("*").eq("series_id", series.id).order("sort_order"),
  ]);

  const workList = (works ?? []) as Work[];
  const imageList = (images ?? []) as SeriesImage[];

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-5 py-10">
      <div className="space-y-2 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-chrome-dark">Special Project</p>
        <ChromeHeading as="h1" className="text-3xl sm:text-4xl">
          {series.series_name}
        </ChromeHeading>
        {series.description && <p className="mx-auto max-w-xl text-sm text-deep-blue/70">{series.description}</p>}
      </div>

      <section>
        <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-deep-blue/50">系列影片</h2>
        {workList.length === 0 ? (
          <EmptyState>這個系列目前還沒有已發佈的影片。</EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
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
              <div key={img.id} className="relative aspect-square w-full overflow-hidden rounded-lg">
                <Image src={img.image_url} alt={img.caption ?? series.series_name} fill className="object-cover" />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
