import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkDetailView } from "@/components/works/work-detail-view";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbJsonLd, buildWorkVideoJsonLd } from "@/lib/seo";
import { getAllWorks, getWorkById } from "@/lib/works-data";

export async function generateStaticParams() {
  const { works } = await getAllWorks();
  return works.map((w) => ({ id: w.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const work = await getWorkById(id);
  if (!work) return {};
  return {
    title: work.title,
    description: work.summary ?? `${work.client_name ?? ""} 合作作品：${work.title}`,
    alternates: { canonical: `/work/${work.id}` },
    openGraph: work.cover_image_url ? { images: [{ url: work.cover_image_url }] } : undefined,
  };
}

/**
 * 建置當下已知的作品——保留這個路徑型網址（舊連結相容、有真正的 OG 標籤方便
 * 社群分享），實際畫面內容交給 <WorkDetailView>（Client Component，讀取即時
 * 資料，見 lib/live-data-context.tsx）。如果這支作品之後被下架，WorkDetailView
 * 偵測到即時資料裡已經沒有這筆之後，會自動顯示「已下架」提示，不會停留在
 * 建置當下的舊內容。
 *
 * 後台新增的「新」作品（建置之後才發布）沒有對應的路徑型網址，請改用
 * /work/?id=作品ID 這個一定存在的靜態頁面分享——見 /work/page.tsx。
 */
export default async function WorkDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const work = await getWorkById(id);
  if (!work) notFound();

  return (
    <>
      <WorkDetailView id={id} />
      <JsonLd data={buildWorkVideoJsonLd(work)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "全部作品", path: "/works" },
          { name: work.title, path: `/work/${work.id}` },
        ])}
      />
    </>
  );
}
