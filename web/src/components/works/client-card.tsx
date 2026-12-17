import Link from "next/link";
import type { ClientSummary } from "@/lib/works-data";

/** 業主索引卡片——郵票齒孔造型，淺紫色底，與產業分類卡片（淺藍／白）明顯區隔。 */
export function ClientCard({ client }: { client: ClientSummary }) {
  return (
    <Link href={`/works/client/${encodeURIComponent(client.name)}`} className="block">
      <div className="stamp-edge flex items-center gap-2 border border-[#62418A]/30 bg-[#F6EFFB] p-3 transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_rgba(98,65,138,0.35)] sm:gap-3 sm:p-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#62418A] bg-white font-black text-[#62418A] sm:h-10 sm:w-10">
          {client.name.slice(0, 1)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block break-words text-sm font-bold leading-snug text-deep-blue">{client.name}</span>
          <span className="block text-[11px] text-deep-blue/50">{client.workCount} 支作品</span>
        </span>
        <span className="shrink-0 font-mono text-[#62418A]">→</span>
      </div>
    </Link>
  );
}
