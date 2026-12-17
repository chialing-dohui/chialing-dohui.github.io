import Image from "next/image";
import type { Work } from "@/types/database";

const CATEGORY_LABEL: Record<string, string> = {
  film_media: "節目／影視推廣",
  brand_commercial: "品牌／商業合作",
  personal_life: "個人／生活風格",
  public_affairs: "政策／公共議題",
};

function formatViewCount(n: number): string {
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}萬`;
  return n.toLocaleString();
}

export function WorkCard({
  work,
  rank,
  categoryLabel,
}: {
  work: Work;
  rank?: number;
  categoryLabel?: string;
}) {
  return (
    <a href={`/work/${work.id}`} className="group block">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border-2 border-deep-blue bg-gradient-to-br from-ice-blue to-white">
        {work.cover_image_url ? (
          <Image
            src={work.cover_image_url}
            alt={work.title}
            fill
            sizes="(max-width: 640px) 50vw, 220px"
            className="object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-xs text-deep-blue/30">
            NO COVER
          </div>
        )}
        {rank !== undefined && (
          <span className="absolute left-1.5 top-1.5 rounded border-2 border-deep-blue bg-white px-1.5 py-0.5 font-mono text-xs font-black text-deep-blue shadow-[2px_2px_0_rgba(24,37,105,0.3)]">
            #{rank}
          </span>
        )}
        <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full border border-deep-blue/40 bg-white/95 px-2 py-0.5 font-mono text-[10px] font-bold text-deep-blue">
          <span aria-hidden="true">▶</span>
          {formatViewCount(work.view_count)}
        </span>
      </div>
      <h3 className="mt-2 line-clamp-2 text-sm font-bold text-deep-blue">{work.title}</h3>
      {categoryLabel && (
        <span className="mt-1 inline-block rounded-full bg-ice-blue px-2 py-0.5 text-[11px] font-medium text-deep-blue/80">
          {categoryLabel}
        </span>
      )}
    </a>
  );
}

export { CATEGORY_LABEL };
