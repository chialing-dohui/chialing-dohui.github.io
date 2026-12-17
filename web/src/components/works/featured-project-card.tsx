import Image from "next/image";
import Link from "next/link";
import { CATEGORY_TAG_CLASS, CLIENT_TAG_CLASS } from "@/lib/ui-constants";
import { categoryHref, clientHref, workHref } from "@/lib/urls";
import type { Category, Work } from "@/types/database";

/**
 * FEATURED PROJECTS 專用的大型編輯式案例卡——比 9:16 Reels 卡片大很多，
 * 保留深藍郵票齒孔邊框語言，但用橫式封面＋完整摘要呈現，對應指令「較大型的
 * 編輯式案例展示」。一排最多2張，不是密集網格。
 */
export function FeaturedProjectCard({ work, category }: { work: Work; category?: Category }) {
  return (
    <div className="stamp-edge flex flex-col gap-0 overflow-hidden border-2 border-deep-blue bg-white sm:flex-row">
      <Link href={workHref(work.id)} className="group relative block aspect-[16/10] w-full shrink-0 sm:aspect-auto sm:w-2/5">
        {work.cover_image_url ? (
          <Image
            src={work.cover_image_url}
            alt={work.title}
            fill
            sizes="(max-width: 640px) 100vw, 360px"
            className="object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-xs text-deep-blue/30">NO COVER</div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <Link href={workHref(work.id)} className="hover:underline">
          <h3 className="text-lg font-black leading-snug text-deep-blue sm:text-xl">{work.title}</h3>
        </Link>
        {work.summary && <p className="line-clamp-3 text-sm leading-relaxed text-deep-blue/70">{work.summary}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          {category && (
            <Link
              href={categoryHref(category.key)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition hover:opacity-80 ${CATEGORY_TAG_CLASS}`}
            >
              {category.display_name_full}
            </Link>
          )}
          {work.client_name && (
            <Link
              href={clientHref(work.client_name)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition hover:opacity-80 ${CLIENT_TAG_CLASS}`}
            >
              {work.client_name}
            </Link>
          )}
          <Link href={workHref(work.id)} className="ml-auto whitespace-nowrap font-mono text-xs font-bold text-deep-blue hover:underline">
            查看作品 →
          </Link>
        </div>
      </div>
    </div>
  );
}
