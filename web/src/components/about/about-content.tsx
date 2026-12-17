"use client";

import Link from "next/link";
import { SectionTitle } from "@/components/ui/section-title";
import { AboutMeSection } from "@/components/about/about-me-section";
import { SITE } from "@/lib/seo";
import { useLiveData } from "@/lib/live-data-context";

/** 獨立「關於我」頁內容——Client Component，讀取 <LiveDataProvider> 的即時資料，後台發布後訪客重新整理即可看到。 */
export function AboutContent() {
  const { bundle } = useLiveData();
  if (!bundle.profile) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-5 py-16">
      <Link href="/works" className="inline-block font-mono text-xs font-bold text-deep-blue hover:underline">
        ← 返回作品集
      </Link>
      <div className="space-y-1 text-center">
        <SectionTitle as="h1" titleKey="about" priority />
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-deep-blue/60">{SITE.jobTitle}</p>
      </div>
      <AboutMeSection as="h2" profile={bundle.profile.profile} awards={bundle.profile.awards} />
    </div>
  );
}
