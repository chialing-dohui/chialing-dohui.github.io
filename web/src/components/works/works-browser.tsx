"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkCard } from "@/components/works/work-card";
import { WorksFilterBar } from "@/components/works/works-filter-bar";
import { WORK_GRID_CLASS } from "@/lib/ui-constants";
import { rankingViewCount } from "@/lib/view-count";
import { filterWorks, sortWorks, type WorksSortKey } from "@/lib/works-selectors";
import { useLiveData } from "@/lib/live-data-context";
import { trackEvent } from "@/lib/analytics";

const PAGE_SIZE = 24;

/**
 * <WorksBrowser> 讀取 useSearchParams()，靜態匯出時必須包在 <Suspense> 裡；
 * 沒有指定 fallback 的話，建置產出的靜態 HTML 在這個區塊會是完全空白
 * （連搜尋列都不會出現），造成兩個問題：(1) 訪客瀏覽器還沒執行完
 * JavaScript 前，畫面會有明顯的版面跳動（CLS）；(2) 不會執行 JavaScript
 * 的搜尋引擎爬蟲，看到的就是一片空白。這個骨架畫面讓靜態 HTML 至少有
 * 跟實際內容相近的高度與結構，兩個問題都能緩解（但爬蟲仍然看不到真正
 * 的作品資料——那是因為作品資料本來就只能在瀏覽器執行階段向 Supabase
 * 讀取，屬於純靜態架構的已知限制，已在 PROJECT_PLAN.md 說明）。
 */
export function WorksBrowserSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-6 h-[52px] animate-pulse rounded border-2 border-deep-blue/10 bg-ice-blue/20" />
      <div className={WORK_GRID_CLASS}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="aspect-[9/16] w-full animate-pulse rounded-lg bg-ice-blue/30" />
        ))}
      </div>
    </div>
  );
}

/**
 * ALL WORKS 頁面的「復古數位檔案瀏覽視窗」互動層——搜尋、產業篩選、
 * 內容類型篩選、業主篩選、排序皆為真正可操作的網頁元件，資料來自
 * <LiveDataProvider> 的即時資料（見 lib/live-data-context.tsx），
 * 後台新增/修改/下架作品後，訪客重新整理就看得到，不需要重新部署。
 *
 * 三套分類（產業／內容類型／業主）支援交叉篩選：不論從首頁哪一張分類卡片
 * 點進來、或是用網址參數 ?industry=／?content=／?client=／?q=／?sort= 直接
 * 連結進來（GitHub Pages 純靜態環境下，這是確保「新分類/新業主也能連結過來
 * 不會404」的做法——/works/ 這個靜態檔案本來就存在，只是用參數決定要套用
 * 哪個篩選條件），這裡都用同一份完整作品清單去篩選，進來之後還能繼續疊加
 * 其他條件。網址參數優先於 initial*Key（path 分類頁傳進來的預設值）。
 */
export function WorksBrowser({
  initialCategoryKey = "all",
  initialContentTypeKey = "all",
  initialClientName = "all",
}: {
  initialCategoryKey?: string;
  initialContentTypeKey?: string;
  initialClientName?: string;
}) {
  const { bundle } = useLiveData();
  const { works, categories, contentTypes, clients } = bundle;
  const clientNames = useMemo(() => clients.map((c) => c.name), [clients]);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramCategory = searchParams.get("industry");
  const paramContent = searchParams.get("content");
  const paramClient = searchParams.get("client");
  const paramQuery = searchParams.get("q");
  const paramSort = searchParams.get("sort");

  const [search, setSearch] = useState(paramQuery ?? "");
  const [categoryKey, setCategoryKey] = useState(paramCategory ?? initialCategoryKey);
  const [contentTypeKey, setContentTypeKey] = useState(paramContent ?? initialContentTypeKey);
  const [clientName, setClientName] = useState(paramClient ?? initialClientName);
  const [sort, setSort] = useState<WorksSortKey>(paramSort === "date" ? "date" : "views");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const contentTypeById = useMemo(() => new Map(contentTypes.map((c) => [c.id, c])), [contentTypes]);

  const hasActiveFilters =
    search.trim() !== "" || categoryKey !== "all" || contentTypeKey !== "all" || clientName !== "all";

  const clearFilters = () => {
    setSearch("");
    setCategoryKey("all");
    setContentTypeKey("all");
    setClientName("all");
    setVisibleCount(PAGE_SIZE);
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

  // 篩選或排序條件一變，分頁重新從第一批開始顯示
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, categoryKey, contentTypeKey, clientName, sort]);

  // 搜尋字詞做 debounce 再回報，避免每打一個字就送一次事件
  useEffect(() => {
    const term = search.trim();
    if (!term) return;
    const timer = setTimeout(() => trackEvent("search", { search_term: term }), 800);
    return () => clearTimeout(timer);
  }, [search]);

  // 把目前的搜尋字／篩選／排序同步進網址查詢字串（用 replace 不留歷史紀錄）：
  // 從這裡點進單支作品詳情頁後按瀏覽器上一頁，網址會是「離開前那一刻」的
  // 完整篩選條件，瀏覽器也會一併還原當時的捲動位置，不需要自己另外存捲動值。
  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (categoryKey !== "all") params.set("industry", categoryKey);
    if (contentTypeKey !== "all") params.set("content", contentTypeKey);
    if (clientName !== "all") params.set("client", clientName);
    if (sort !== "views") params.set("sort", sort);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, categoryKey, contentTypeKey, clientName, sort, pathname]);

  const visibleWorks = filtered.slice(0, visibleCount);

  return (
    <div>
      <WorksFilterBar
        search={search}
        onSearchChange={setSearch}
        categoryKey={categoryKey}
        onCategoryChange={(value) => {
          setCategoryKey(value);
          trackEvent("category_click", { category: value, source: "works_browser_filter" });
        }}
        contentTypeKey={contentTypeKey}
        onContentTypeChange={(value) => {
          setContentTypeKey(value);
          trackEvent("content_type_click", { content_type: value, source: "works_browser_filter" });
        }}
        clientName={clientName}
        onClientChange={(value) => {
          setClientName(value);
          trackEvent("client_click", { client: value, source: "works_browser_filter" });
        }}
        sort={sort}
        onSortChange={(value) => {
          setSort(value);
          trackEvent("sort_toggle", { sort_mode: value, source: "works_browser" });
        }}
        categories={categories}
        contentTypes={contentTypes}
        clientNames={clientNames}
        hasActiveFilters={hasActiveFilters}
        onClear={clearFilters}
        resultCount={filtered.length}
      />

      {filtered.length === 0 ? (
        <EmptyState>{hasActiveFilters ? "沒有符合條件的作品。" : "作品陸續更新中。"}</EmptyState>
      ) : (
        <>
          <div className={WORK_GRID_CLASS}>
            {visibleWorks.map((work, i) => (
              <WorkCard
                key={work.id}
                work={work}
                rank={sort === "views" && rankingViewCount(work) !== null ? i + 1 : undefined}
                category={work.category_id ? categoryById.get(work.category_id) : undefined}
                contentType={
                  work.primary_content_type_id ? contentTypeById.get(work.primary_content_type_id) : undefined
                }
              />
            ))}
          </div>
          {visibleCount < filtered.length && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setVisibleCount((c) => c + PAGE_SIZE);
                  trackEvent("load_more_works", { visible_count: visibleCount + PAGE_SIZE });
                }}
                className="rounded-full border-2 border-deep-blue px-6 py-2 text-sm font-bold text-deep-blue transition hover:bg-ice-blue/40"
              >
                載入更多（{filtered.length - visibleCount} 支）
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
