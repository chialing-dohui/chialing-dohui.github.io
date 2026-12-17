"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { WorkCard } from "@/components/works/work-card";
import { WORK_GRID_CLASS } from "@/lib/ui-constants";
import type { Category, Work } from "@/types/database";

type SortKey = "views" | "date";

/**
 * ALL WORKS 頁面的「復古數位檔案瀏覽視窗」互動層——搜尋、分類篩選、
 * 業主篩選、排序皆為真正可操作的網頁元件（client component），
 * 資料來自伺服器端已經抓好的真實作品清單，不是另外打 API。
 */
export function WorksBrowser({
  works,
  categories,
  clientNames,
}: {
  works: Work[];
  categories: Category[];
  clientNames: string[];
}) {
  const [search, setSearch] = useState("");
  const [categoryKey, setCategoryKey] = useState("all");
  const [clientName, setClientName] = useState("all");
  const [sort, setSort] = useState<SortKey>("views");

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    let list = works.filter((w) => {
      if (term && !w.title.toLowerCase().includes(term)) return false;
      if (categoryKey !== "all") {
        const cat = w.category_id ? categoryById.get(w.category_id) : undefined;
        if (cat?.key !== categoryKey) return false;
      }
      if (clientName !== "all" && w.client_name !== clientName) return false;
      return true;
    });
    list = [...list].sort((a, b) =>
      sort === "views"
        ? b.view_count - a.view_count
        : new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime()
    );
    return list;
  }, [works, search, categoryKey, clientName, sort, categoryById]);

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
          onChange={(e) => setCategoryKey(e.target.value)}
          className="border-2 border-deep-blue/40 bg-white px-2 py-1.5 text-deep-blue outline-none focus:border-deep-blue"
        >
          <option value="all">全部分類</option>
          {categories.map((c) => (
            <option key={c.id} value={c.key}>
              {c.display_name_full}
            </option>
          ))}
        </select>
        <select
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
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
            onClick={() => setSort("views")}
            className={`rounded-sm px-2 py-1 transition ${sort === "views" ? "bg-deep-blue text-white" : "text-deep-blue/60"}`}
          >
            依瀏覽數
          </button>
          <button
            type="button"
            onClick={() => setSort("date")}
            className={`rounded-sm px-2 py-1 transition ${sort === "date" ? "bg-deep-blue text-white" : "text-deep-blue/60"}`}
          >
            依發布日期
          </button>
        </div>
        <span className="ml-auto whitespace-nowrap text-deep-blue/50">{filtered.length} 筆結果</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState>找不到符合條件的作品。</EmptyState>
      ) : (
        <div className={WORK_GRID_CLASS}>
          {filtered.map((work, i) => (
            <WorkCard
              key={work.id}
              work={work}
              rank={sort === "views" ? i + 1 : undefined}
              category={work.category_id ? categoryById.get(work.category_id) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
