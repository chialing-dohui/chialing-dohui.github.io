import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RetroRankingWindow } from "@/components/ui/retro-ranking-window";
import { WorksBrowser, WorksBrowserSkeleton } from "@/components/works/works-browser";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getContentTypeByKey, getContentTypes } from "@/lib/works-data";

export async function generateStaticParams() {
  const { contentTypes } = await getContentTypes();
  return contentTypes.map((c) => ({ contentType: c.key }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ contentType: string }>;
}): Promise<Metadata> {
  const { contentType: key } = await params;
  const { contentType } = await getContentTypeByKey(key);
  if (!contentType) return {};
  return {
    title: contentType.name_zh,
    description: `${contentType.name_zh}（${contentType.name_en}）類型作品`,
    alternates: { canonical: `/works/content/${contentType.key}` },
  };
}

/**
 * 內容類型頁——「BROWSE BY CONTENT」索引卡片點擊後的目的地，與分類頁／業主頁／
 * 作品總覽共用同一套 WorksBrowser（真正可交叉篩選、讀取即時資料），進來時預先
 * 選好這個內容類型，使用者仍可以再疊加產業／業主／關鍵字等條件。
 *
 * 後台新增的內容類型，一律也能透過 /works/?content=類型key 這個一定存在的
 * 靜態頁面＋網址參數瀏覽，不受建置時間點影響。
 */
export default async function ContentTypePage({
  params,
}: {
  params: Promise<{ contentType: string }>;
}) {
  const { contentType: key } = await params;
  const { contentType } = await getContentTypeByKey(key);

  if (!contentType) notFound();

  return (
    <div className="px-4 py-8 sm:px-8 sm:py-10">
      <Link href="/works" className="mb-4 inline-block font-mono text-xs font-bold text-deep-blue hover:underline">
        ← 返回作品集
      </Link>
      <RetroRankingWindow titleText={`${contentType.icon ?? "✦"} ${contentType.name_zh}`} titleAs="h1">
        <Suspense fallback={<WorksBrowserSkeleton />}>
          <WorksBrowser initialContentTypeKey={contentType.key} />
        </Suspense>
      </RetroRankingWindow>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "全部作品", path: "/works" },
          { name: contentType.name_zh, path: `/works/content/${contentType.key}` },
        ])}
      />
    </div>
  );
}
