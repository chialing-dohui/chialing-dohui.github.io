import Link from "next/link";
import { clientHref } from "@/lib/urls";
import { trackEvent } from "@/lib/analytics";
import type { ClientSummary } from "@/lib/works-data";

/**
 * 業主索引卡片——純文字，淺紫色底，與產業分類卡片（淺藍／白）明顯區隔。
 * 不顯示 Logo／頭像／圓形縮寫，只有業主名稱、作品數量、箭頭。
 */
export function ClientCard({ client }: { client: ClientSummary }) {
  return (
    <Link
      href={clientHref(client.name)}
      className="block"
      onClick={() => trackEvent("client_click", { client: client.name, source: "home_browse" })}
    >
      <div className="stamp-edge flex items-center gap-2 border border-[#62418A]/30 bg-[#F6EFFB] px-3 py-2 transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_rgba(98,65,138,0.35)]">
        <span className="min-w-0 flex-1">
          <span className="block break-words text-sm font-bold leading-snug text-deep-blue">{client.name}</span>
          <span className="block text-[11px] text-deep-blue/50">{client.workCount} 支作品</span>
        </span>
        <span className="shrink-0 font-mono text-[#62418A]">→</span>
      </div>
    </Link>
  );
}
