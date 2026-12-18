"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { RetroRankingWindow } from "@/components/ui/retro-ranking-window";
import { WorkCard } from "@/components/works/work-card";
import { WorksFilterBar } from "@/components/works/works-filter-bar";
import { HOME_WORKS_GRID_CLASS, homeWorksCardVisibilityClass } from "@/lib/ui-constants";
import { rankingViewCount } from "@/lib/view-count";
import { filterWorks, selectRankingLastSyncedAt, sortWorks, type WorksSortKey } from "@/lib/works-selectors";
import { useLiveData } from "@/lib/live-data-context";
import { trackEvent } from "@/lib/analytics";
import { buildWorkItemListJsonLd } from "@/lib/seo";

/**
 * 首頁 WORKS 區塊——搜尋／篩選列直接沿用全部作品頁 <WorksBrowser> 同一套
 * filterWorks/sortWorks 邏輯與 <WorksFilterBar> 元件，確保「搜尋同一個關鍵字、
 * 選同一個分類」在首頁跟 /works 頁得到完全一樣的結果，不會各自實作出兩套
 * 容易跑掉的篩選規則。首頁本身不讀網址參數（不需要可從外部直接連到「首頁＋
 * 某個篩選狀態」），只有點擊「瀏覽全部作品」當下，才把目前的篩選/排序狀態
 * 組成網址參數帶去 /works，讓訪客在那邊可以繼續用同樣條件往下瀏覽。
 */
export function HomeWorksSection() {
  const { bundle } = useLiveData();
  const { works, categories, contentTypes, clients, settings } = bundle;
  const clientNames = useMemo(() => clients.map((c) => c.name), [clients]);

  const [search, setSearch] = useState("");
  const [categoryKey, setCategoryKey] = useState("all");
  const [contentTypeKey, setContentTypeKey] = useState("all");
  const [clientName, setClientName] = useState("all");
  const [sort, setSort] = useState<WorksSortKey>("views");

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const contentTypeById = useMemo(() => new Map(contentTypes.map((c) => [c.id, c])), [contentTypes]);

  const hasActiveFilters =
    search.trim() !== "" || categoryKey !== "all" || contentTypeKey !== "all" || clientName !== "all";

  const clearFilters = () => {
    setSearch("");
    setCategoryKey("all");
    setContentTypeKey("all");
    setClientName("all");
  };

  const filtered = useMemo(() => {
    const matched = filterWorks(works, categoryById, contentTypeById, {
      search,
      categoryKey,
      contentTypeKey,
      clientName,
    });
    return sortWorks(matched, sort);
  }, [works, search, categoryKey, contentTypeKey, clientName, sort, categoryById, contentTypeById]);

  // 首頁預覽區塊桌機最多8欄×2排＝16支，後台「顯示支數」設定仍然有效，
  // 但做為預覽區塊的上限不超過這個版面設計值；完整清單在 /works 頁。
  const previewLimit = Math.min(settings?.ranking_display_count ?? 16, 16);
  const displayedWorks = filtered.slice(0, previewLimit);
  const rankingLastSyncedAt = sort === "views" ? selectRankingLastSyncedAt(displayedWorks) : null;

  function allWorksHref(): string {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (categoryKey !== "all") params.set("industry", categoryKey);
    if (contentTypeKey !== "all") params.set("content", contentTypeKey);
    if (clientName !== "all") params.set("client", clientName);
    if (sort !== "views") params.set("sort", sort);
    const qs = params.toString();
    return qs ? `/works?${qs}` : "/works";
  }

  return (
    <section id="ranking" className="scroll-mt-24">
      <RetroRankingWindow titleKey="worksHome">
        <div className="mb-3 flex justify-end">
          <Link
            href={allWorksHref()}
            onClick={() => trackEvent("view_all_works_click", { source: "home_works_top" })}
            className="font-mono text-xs font-bold text-deep-blue hover:underline"
          >
            瀏覽全部作品 →
          </Link>
        </div>
        <WorksFilterBar
          search={search}
          onSearchChange={setSearch}
          categoryKey={categoryKey}
          onCategoryChange={(value) => {
            setCategoryKey(value);
            trackEvent("category_click", { category: value, source: "home_works_filter" });
          }}
          contentTypeKey={contentTypeKey}
          onContentTypeChange={(value) => {
            setContentTypeKey(value);
            trackEvent("content_type_click", { content_type: value, source: "home_works_filter" });
          }}
          clientName={clientName}
          onClientChange={(value) => {
            setClientName(value);
            trackEvent("client_click", { client: value, source: "home_works_filter" });
          }}
          sort={sort}
          onSortChange={(value) => {
            setSort(value);
            trackEvent("sort_toggle", { sort_mode: value, source: "home_works" });
          }}
          categories={categories}
          contentTypes={contentTypes}
          clientNames={clientNames}
          hasActiveFilters={hasActiveFilters}
          onClear={clearFilters}
          resultCount={filtered.length}
        />

        {displayedWorks.length === 0 ? (
          <EmptyState>{hasActiveFilters ? "沒有符合條件的作品。" : "目前還沒有已發佈的作品。"}</EmptyState>
        ) : (
          <>
            <div className={HOME_WORKS_GRID_CLASS}>
              {displayedWorks.map((work, i) => (
                <div key={work.id} className={homeWorksCardVisibilityClass(i)}>
                  <WorkCard
                    work={work}
                    rank={sort === "views" && rankingViewCount(work) !== null ? i + 1 : undefined}
                    category={work.category_id ? categoryById.get(work.category_id) : undefined}
                    contentType={
                      work.primary_content_type_id ? contentTypeById.get(work.primary_content_type_id) : undefined
                    }
                  />
                </div>
              ))}
            </div>
            {rankingLastSyncedAt && (
              <p className="mt-3 text-right font-mono text-[11px] text-deep-blue/40">
                數據最後更新：{rankingLastSyncedAt}
              </p>
            )}
            <div className="mt-6 flex justify-center">
              <Link
                href={allWorksHref()}
                onClick={() => trackEvent("view_all_works_click", { source: "home_works_bottom" })}
                className="rounded-full border-2 border-deep-blue bg-deep-blue px-6 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
              >
                瀏覽全部作品 →
              </Link>
            </div>
            <script
              type="application/ld+json"
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWorkItemListJsonLd(displayedWorks)) }}
            />
          </>
        )}
      </RetroRankingWindow>
    </section>
  );
}
