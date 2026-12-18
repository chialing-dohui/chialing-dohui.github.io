"use client";

import Image from "next/image";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { Sparkle } from "@/components/ui/sparkle";
import { SectionTitle } from "@/components/ui/section-title";
import { CategoryCard } from "@/components/works/category-card";
import { ClientCard } from "@/components/works/client-card";
import { ContentTypeCard } from "@/components/works/content-type-card";
import { AboutMeSection } from "@/components/about/about-me-section";
import { CoursesWorkshopsSection } from "@/components/courses/courses-workshops-section";
import { HomeWorksSection } from "@/components/home/home-works-section";
import { SITE } from "@/lib/seo";
import { CATEGORY_GRID_CLASS, CLIENT_GRID_CLASS, CONTENT_TYPE_GRID_CLASS } from "@/lib/ui-constants";
import { useLiveData } from "@/lib/live-data-context";
import { trackEvent } from "@/lib/analytics";

/**
 * 首頁主要內容——改成 Client Component 是因為要讀取 <LiveDataProvider> 的即時資料
 * （見 lib/live-data-context.tsx）：進站當下先用建置階段的種子畫面，掛載後立刻
 * 換成 Supabase 的最新內容，後台發布後訪客重新整理即可看到，不需要重新部署。
 */
export function HomeContent() {
  const { bundle } = useLiveData();
  const { categories, contentTypes, clients, profile } = bundle;
  const heroServices = profile?.services ?? [];
  const heroTitlePrimary = profile?.profile.title_primary ?? "短影音編導｜創意企劃｜內容策略｜後製剪輯";

  // 是否顯示內容類型完全依照後台「顯示」開關決定（Supabase是唯一資料來源），
  // 即使目前0支作品也要顯示入口；點進去該類型時由該頁顯示「作品陸續更新中」，
  // 不在首頁就先行隱藏空白分類。
  const visibleContentTypes = contentTypes;

  // BROWSE BY CLIENT 只顯示後台設定「首頁顯示」的業主；業主作品頁／篩選選單仍然用完整清單
  const homepageClients = clients.filter((c) => c.showOnHomepage);

  return (
    <div className="space-y-14 px-4 py-8 sm:px-8 sm:py-10">
      {/* Hero：左側字標+文案+按鈕、右側手機/CD拼貼，垂直置中對齊；高度完全由內容自然撐開，不加人工留白 */}
      <section className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6 lg:gap-10">
        <div className="relative w-full space-y-2 sm:w-[48%]">
          <Image
            src="/design/hero-dv-camera.webp"
            alt=""
            width={260}
            height={193}
            className="absolute -left-4 -top-9 hidden w-16 -rotate-6 sm:block lg:w-20 lg:-top-11"
            aria-hidden="true"
          />
          <Sparkle size={16} className="absolute -top-1 left-20 sm:left-28" />
          <Sparkle size={11} className="absolute right-6 top-1 opacity-70 sm:right-10" />

          <h1>
            <Image
              src="/design/brand-wordmark.png"
              alt="CHIALING+0"
              width={2071}
              height={416}
              priority
              className="h-auto w-full"
            />
          </h1>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-deep-blue/70 sm:text-sm">
            {SITE.jobTitle}
          </p>
          <p className="text-sm font-medium text-deep-blue/80">{heroTitlePrimary}</p>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {heroServices.map((s) =>
              s.href.startsWith("http") ? (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("service_tag_click", { label: s.label, source: "home_hero" })}
                  className="rounded-full border border-deep-blue/30 bg-ice-blue/40 px-2.5 py-1 font-mono text-[11px] font-medium text-deep-blue/80 transition hover:border-deep-blue hover:bg-ice-blue/70"
                >
                  {s.label}
                </a>
              ) : (
                <Link
                  key={s.id}
                  href={s.href}
                  className="rounded-full border border-deep-blue/30 bg-ice-blue/40 px-2.5 py-1 font-mono text-[11px] font-medium text-deep-blue/80 transition hover:border-deep-blue hover:bg-ice-blue/70"
                >
                  {s.label}
                </Link>
              )
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="#ranking"
              className="rounded-full border-2 border-deep-blue bg-deep-blue px-5 py-2 text-sm font-bold text-white transition hover:opacity-90"
            >
              看作品 →
            </Link>
            <Link
              href="/contact"
              onClick={() => trackEvent("contact_inquiry_click", { source: "home_hero" })}
              className="rounded-full border-2 border-deep-blue px-5 py-2 text-sm font-bold text-deep-blue transition hover:bg-ice-blue/40"
            >
              合作洽詢
            </Link>
          </div>
        </div>

        <div className="hidden sm:block sm:w-[38%]">
          <Image
            src="/design/hero-collage.webp"
            alt="CD 隨身聽與翻蓋手機的 Y2K 視覺拼貼"
            width={1200}
            height={903}
            priority
            className="h-auto w-full"
          />
        </div>
      </section>

      {/*
        1｜WORKS——搜尋／篩選／排序整合進同一個區塊（原獨立排序按鈕已移除，
        改用下方搜尋列裡的排序切換，見 <HomeWorksSection>）。
      */}
      <HomeWorksSection />

      {/*
        2｜3｜4｜三套 BROWSE 分類區塊（產業／內容類型／業主）放在同一個較窄的
        space-y 容器裡，讓彼此之間的垂直留白比其他區塊更緊湊一些；外層仍是這份
        清單裡的其中一項，所以跟上（排行榜）下（近期作品）的距離維持不變。
      */}
      <div className="space-y-8">
        {/* 2｜四大產業分類 */}
        <section id="browse-industry" className="scroll-mt-24">
          <SectionTitle as="h2" titleKey="industry" className="mb-5" />
          {categories.length === 0 ? (
            <EmptyState>分類資料尚未就緒。</EmptyState>
          ) : (
            <div className={CATEGORY_GRID_CLASS}>
              {categories.map((cat) => (
                <CategoryCard key={cat.id} category={cat} />
              ))}
            </div>
          )}
        </section>

        {/* 3｜BROWSE BY CONTENT——跟產業分類、業主完全獨立的第三套分類系統 */}
        {visibleContentTypes.length > 0 && (
          <section id="browse-content" className="scroll-mt-24">
            <SectionTitle as="h2" titleKey="content" className="mb-5" />
            <div className={CONTENT_TYPE_GRID_CLASS}>
              {visibleContentTypes.map((ct) => (
                <ContentTypeCard key={ct.id} contentType={ct} />
              ))}
            </div>
          </section>
        )}

        {/* 4｜BROWSE BY CLIENT——獨立大區塊，不與產業分類擠在同一排；只顯示後台設定「首頁顯示」的業主 */}
        <section id="browse-client" className="scroll-mt-24">
          <SectionTitle as="h2" titleKey="client" className="mb-1" />
          <div className="mb-5 flex items-center justify-end">
            {clients.length > homepageClients.length && (
              <Link href="/works" className="font-mono text-xs font-bold text-deep-blue hover:underline">
                更多業主 →
              </Link>
            )}
          </div>
          {homepageClients.length === 0 ? (
            <EmptyState>目前還沒有合作業主資料。</EmptyState>
          ) : (
            <div className={CLIENT_GRID_CLASS}>
              {homepageClients.map((client) => (
                <ClientCard key={client.name} client={client} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/*
        首頁獨立的 LATEST WORKS 區塊已移除——改用上方 WORKS 區塊的「最新發布
        排序」取代，避免同一支作品在首頁重複出現兩次（見 PROJECT_PLAN.md）。
      */}

      {/*
        FEATURED PROJECTS／SPECIAL PROJECTS 暫時從首頁移除（只是前台展示暫停，
        資料、資料庫欄位、特殊企劃架構與後台管理功能完全保留，日後可視需求重新開放）。
        見 PROJECT_PLAN.md 第14.7節。
      */}

      {/* 5｜COURSES & WORKSHOPS——放在 BROWSE BY CLIENT 下方、ABOUT ME 上方，資料來自後台「課程與講座管理」 */}
      <CoursesWorkshopsSection />

      {/* 6｜About Me——內容與 /about 獨立頁共用同一份資料（見 lib/profile-data.ts） */}
      <section id="about" className="scroll-mt-24">
        <SectionTitle as="h2" titleKey="about" className="mb-5" />
        {bundle.profile && (
          <AboutMeSection profile={bundle.profile.profile} awards={bundle.profile.awards} />
        )}
      </section>
    </div>
  );
}
