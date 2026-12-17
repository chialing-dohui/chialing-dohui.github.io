import Link from "next/link";
import { clientHref } from "@/lib/urls";
import { trackEvent } from "@/lib/analytics";
import { BROWSE_CARD_BODY_CLASS, BROWSE_CARD_LINK_CLASS } from "@/lib/ui-constants";
import type { ClientSummary } from "@/lib/works-data";

/**
 * 業主索引卡片——純文字，淺紫色底（跟作品卡片上的業主標籤同色系），
 * 不顯示 Logo／頭像／圓形縮寫，只有業主名稱、作品數量、箭頭。
 */
export function ClientCard({ client }: { client: ClientSummary }) {
  return (
    <Link
      href={clientHref(client.name)}
      className={BROWSE_CARD_LINK_CLASS}
      onClick={() => trackEvent("client_click", { client: client.name, source: "home_browse" })}
    >
      <div
        className={`stamp-edge ${BROWSE_CARD_BODY_CLASS} gap-2 border border-[#62418A]/30 bg-[#EDE3F6] px-3 py-2 transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_rgba(98,65,138,0.35)]`}
      >
        <span className="min-w-0 flex-1">
          <span className="block break-words text-sm font-bold leading-snug text-deep-blue">{client.name}</span>
          <span className="block text-[11px] text-deep-blue/50">{client.workCount} 支作品</span>
        </span>
        <span className="shrink-0 font-mono text-[#62418A]">→</span>
      </div>
    </Link>
  );
}
