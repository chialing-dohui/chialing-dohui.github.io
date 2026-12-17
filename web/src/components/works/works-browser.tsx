"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkCard } from "@/components/works/work-card";
import { WORK_GRID_CLASS } from "@/lib/ui-constants";
import { compareWorksByRanking, rankingViewCount } from "@/lib/view-count";
import { useLiveData } from "@/lib/live-data-context";
import { trackEvent } from "@/lib/analytics";

type SortKey = "views" | "date";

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
  const [sort, setSort] = useState<SortKey>(paramSort === "date" ? "date" : "views");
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
    const term = search.trim().toLowerCase();
    let list = works.filter((w) => {
      if (term && !w.title.toLowerCase().includes(term)) return false;
      if (categoryKey !== "all") {
        const cat = w.category_id ? categoryById.get(w.category_id) : undefined;
        if (cat?.key !== categoryKey) return false;
      }
      if (contentTypeKey !== "all") {
        const ct = w.primary_content_type_id ? contentTypeById.get(w.primary_content_type_id) : undefined;
        if (ct?.key !== contentTypeKey) return false;
      }
      if (clientName !== "all" && w.client_name !== clientName) return false;
      return true;
    });
    list = [...list].sort((a, b) =>
      sort === "views"
        ? compareWorksByRanking(a, b)
        : new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime()
    );
    return list;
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
      {/* 復古風格搜尋列及篩選選單 */}
      <div className="mb-6 flex flex-wrap items-center gap-2 border-2 border-deep-blue bg-ice-blue/30 p-3 font-mono text-xs">
        <span className="hidden text-deep-blue/50 sm:inline">&gt;</span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜尋作品名稱..."
          className="min-w-[140px] flex-1 border-2 border-deep-blue/40 bg-white px-3 py-1.5 text-deep-blue outline-none focus:border-deep-blue"
        />
        <select
          value={categoryKey}
          onChange={(e) => {
            setCategoryKey(e.target.value);
            trackEvent("category_click", { category: e.target.value, source: "works_browser_filter" });
          }}
          className="border-2 border-deep-blue/40 bg-white px-2 py-1.5 text-deep-blue outline-none focus:border-deep-blue"
        >
          <option value="all">全部產業</option>
          {categories.map((c) => (
            <option key={c.id} value={c.key}>
              {c.display_name_full}
            </option>
          ))}
        </select>
        <select
          value={contentTypeKey}
          onChange={(e) => {
            setContentTypeKey(e.target.value);
            trackEvent("content_type_click", { content_type: e.target.value, source: "works_browser_filter" });
          }}
          className="border-2 border-deep-blue/40 bg-white px-2 py-1.5 text-deep-blue outline-none focus:border-deep-blue"
        >
          <option value="all">全部內容類型</option>
          {contentTypes.map((c) => (
            <option key={c.id} value={c.key}>
              {c.name_zh}
            </option>
          ))}
        </select>
        <select
          value={clientName}
          onChange={(e) => {
            setClientName(e.target.value);
            trackEvent("client_click", { client: e.target.value, source: "works_browser_filter" });
          }}
          className="border-2 border-deep-blue/40 bg-white px-2 py-1.5 text-deep-blue outline-none focus:border-deep-blue"
        >
          <option value="all">全部業主</option>
          {clientNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-1 border-2 border-deep-blue/40 bg-white p-0.5">
          <button
            type="button"
            onClick={() => {
              setSort("views");
              trackEvent("sort_toggle", { sort_mode: "views", source: "works_browser" });
            }}
            className={`rounded-sm px-2 py-1 transition ${sort === "views" ? "bg-deep-blue text-white" : "text-deep-blue/60"}`}
          >
            依瀏覽數
          </button>
          <button
            type="button"
            onClick={() => {
              setSort("date");
              trackEvent("sort_toggle", { sort_mode: "date", source: "works_browser" });
            }}
            className={`rounded-sm px-2 py-1 transition ${sort === "date" ? "bg-deep-blue text-white" : "text-deep-blue/60"}`}
          >
            依發布日期
          </button>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-sm border-2 border-deep-blue/40 px-2 py-1 text-deep-blue/60 transition hover:border-deep-blue hover:text-deep-blue"
          >
            ✕ 清除篩選
          </button>
        )}
        <span className="ml-auto whitespace-nowrap text-deep-blue/50">{filtered.length} 筆結果</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState>
          {search.trim() === "" ? "作品陸續更新中。" : "找不到符合條件的作品。"}
        </EmptyState>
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
