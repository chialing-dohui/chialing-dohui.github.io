import type { WorksSortKey } from "@/lib/works-selectors";
import type { Category, ContentType } from "@/types/database";

const CONTROL_CLASS =
  "h-9 border-2 border-deep-blue/40 bg-white px-2 text-deep-blue outline-none focus:border-deep-blue";

/**
 * 全部作品頁 <WorksBrowser> 與首頁 WORKS 區塊共用的搜尋／篩選列——確保兩處
 * 操作元件的外觀、互動方式完全一致，不會各自長出不同的使用體驗。所有欄位
 * 統一用 h-9 對齊高度（手機版等高、對齊，不因為 input/select/button 預設
 * 高度不同而參差不齊）。純展示用元件，狀態與 trackEvent 都由呼叫端處理。
 */
export function WorksFilterBar({
  search,
  onSearchChange,
  categoryKey,
  onCategoryChange,
  contentTypeKey,
  onContentTypeChange,
  clientName,
  onClientChange,
  sort,
  onSortChange,
  categories,
  contentTypes,
  clientNames,
  hasActiveFilters,
  onClear,
  resultCount,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  categoryKey: string;
  onCategoryChange: (value: string) => void;
  contentTypeKey: string;
  onContentTypeChange: (value: string) => void;
  clientName: string;
  onClientChange: (value: string) => void;
  sort: WorksSortKey;
  onSortChange: (value: WorksSortKey) => void;
  categories: Category[];
  contentTypes: ContentType[];
  clientNames: string[];
  hasActiveFilters: boolean;
  onClear: () => void;
  resultCount: number;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2 border-2 border-deep-blue bg-ice-blue/30 p-3 font-mono text-xs">
      <span className="hidden text-deep-blue/50 sm:inline">&gt;</span>
      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="搜尋作品名稱..."
        className={`${CONTROL_CLASS} w-full px-3 sm:w-auto sm:min-w-[140px] sm:flex-1`}
      />
      <select value={categoryKey} onChange={(e) => onCategoryChange(e.target.value)} className={CONTROL_CLASS}>
        <option value="all">全部產業</option>
        {categories.map((c) => (
          <option key={c.id} value={c.key}>
            {c.display_name_full}
          </option>
        ))}
      </select>
      <select
        value={contentTypeKey}
        onChange={(e) => onContentTypeChange(e.target.value)}
        className={CONTROL_CLASS}
      >
        <option value="all">全部內容類型</option>
        {contentTypes.map((c) => (
          <option key={c.id} value={c.key}>
            {c.name_zh}
          </option>
        ))}
      </select>
      <select value={clientName} onChange={(e) => onClientChange(e.target.value)} className={CONTROL_CLASS}>
        <option value="all">全部業主</option>
        {clientNames.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
      <div className="flex h-9 items-center gap-1 border-2 border-deep-blue/40 bg-white p-0.5">
        <button
          type="button"
          onClick={() => onSortChange("views")}
          className={`h-full rounded-sm px-2 transition ${
            sort === "views" ? "bg-deep-blue text-white" : "text-deep-blue/60"
          }`}
        >
          依瀏覽數
        </button>
        <button
          type="button"
          onClick={() => onSortChange("date")}
          className={`h-full rounded-sm px-2 transition ${
            sort === "date" ? "bg-deep-blue text-white" : "text-deep-blue/60"
          }`}
        >
          依發布日期
        </button>
      </div>
      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClear}
          className="h-9 rounded-sm border-2 border-deep-blue/40 px-2 text-deep-blue/60 transition hover:border-deep-blue hover:text-deep-blue"
        >
          ✕ 清除篩選
        </button>
      )}
      <span className="ml-auto whitespace-nowrap text-deep-blue/50">{resultCount} 筆結果</span>
    </div>
  );
}
