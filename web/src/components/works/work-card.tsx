import Image from "next/image";
import type { Work } from "@/types/database";

function formatViewCount(n: number): string {
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}萬`;
  return n.toLocaleString();
}

export function WorkCard({ work, rank }: { work: Work; rank?: number }) {
  return (
    <a
      href={`/work/${work.id}`}
      className="group block overflow-hidden rounded-xl border border-deep-blue/10 bg-white transition hover:-translate-y-0.5 hover:border-ice-blue hover:shadow-chrome"
    >
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-gradient-to-br from-chrome-light to-ice-blue">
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
          <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-deep-blue/85 font-mono text-xs font-bold text-white shadow-chrome backdrop-blur">
            {String(rank).padStart(2, "0")}
          </span>
        )}
        <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur">
          {formatViewCount(work.view_count)} views
        </span>
      </div>
      <div className="p-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-deep-blue">{work.title}</h3>
        {work.client_name && <p className="mt-1 text-xs text-deep-blue/45">{work.client_name}</p>}
      </div>
    </a>
  );
}
