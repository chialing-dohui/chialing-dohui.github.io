import { ChromeHeading } from "@/components/ui/chrome-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkCard } from "@/components/works/work-card";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { ProjectSeries, SeriesImage, Work } from "@/types/database";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

/**
 * 特殊企劃系列詳情頁（/special-projects/[slug]，目前用 project_series.id 當 slug）。
 * 支援多支影片（works.series_id）＋多張額外圖片（series_images）。
 * Phase 2 功能性佔位版本，正式版型留待 Phase 3。
 */
export default async function SpecialProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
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
    <div className="mx-auto max-w-4xl space-y-8 px-5 py-10">
      <div>
        <ChromeHeading as="h1" className="text-3xl">
          {series.series_name}
        </ChromeHeading>
        {series.description && (
          <p className="mt-2 text-sm text-deep-blue/70">{series.description}</p>
        )}
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-deep-blue/60">系列影片</h2>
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
          <h2 className="mb-3 text-sm font-semibold text-deep-blue/60">花絮／幕後照片</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {imageList.map((img) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={img.id}
                src={img.image_url}
                alt={img.caption ?? series.series_name}
                className="aspect-square w-full rounded-lg object-cover"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
