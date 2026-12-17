import Image from "next/image";
import Link from "next/link";
import type { ProjectSeries } from "@/types/database";

export function SeriesCard({ series }: { series: ProjectSeries }) {
  return (
    <Link href={`/special-projects/${series.id}`} className="group block">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border-2 border-deep-blue bg-gradient-to-br from-ice-blue to-white">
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
      <h3 className="mt-2 font-bold text-deep-blue">{series.series_name}</h3>
      {series.description && (
        <p className="mt-1 line-clamp-2 text-xs text-deep-blue/50">{series.description}</p>
      )}
      <span className="mt-1 inline-block font-mono text-[11px] font-bold text-deep-blue/70">
        VIEW SERIES →
      </span>
    </Link>
  );
}
