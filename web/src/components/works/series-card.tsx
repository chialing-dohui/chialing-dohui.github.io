import Image from "next/image";
import Link from "next/link";
import type { ProjectSeries } from "@/types/database";

export function SeriesCard({ series }: { series: ProjectSeries }) {
  return (
    <Link
      href={`/special-projects/${series.id}`}
      className="group block overflow-hidden rounded-xl border border-deep-blue/10 bg-white transition hover:-translate-y-0.5 hover:border-ice-blue hover:shadow-chrome"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-deep-blue/10 to-ice-blue">
        {series.cover_image_url ? (
          <Image
            src={series.cover_image_url}
            alt={series.series_name}
            fill
            sizes="(max-width: 640px) 100vw, 480px"
            className="object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-xs text-deep-blue/30">
            SPECIAL PROJECT
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-deep-blue">{series.series_name}</h3>
        {series.description && (
          <p className="mt-1 line-clamp-2 text-xs text-deep-blue/50">{series.description}</p>
        )}
        <span className="mt-3 inline-block font-mono text-[11px] font-semibold tracking-wider text-chrome-dark">
          VIEW SERIES →
        </span>
      </div>
    </Link>
  );
}
