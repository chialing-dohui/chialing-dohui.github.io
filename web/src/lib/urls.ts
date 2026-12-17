/**
 * 站內連結產生——統一用「查詢字串」網址（而不是 /work/作品ID/ 這種路徑型網址），
 * 原因見 PROJECT_PLAN.md 架構說明：GitHub Pages 是純靜態主機，路徑型網址只有
 * 「上次部署時已經存在」的作品/業主/內容類型才有對應的靜態檔案；後台新增的
 * 內容在下次重新部署前沒有這個檔案，若網站內部連結（卡片、標籤）指向這種
 * 網址，點擊時會真的收到404。
 *
 * /work/、/works/ 這兩個頁面本身一定存在（查詢字串不影響主機要回傳哪個檔案），
 * 所以全站內部連結一律指向這裡，交給 <WorkDetailView>／<WorksBrowser>
 * （都讀取即時資料）决定要顯示什麼內容——不論作品/業主/內容類型是舊的還是
 * 剛發布的，都保證點得開、重新整理也不會404。
 *
 * 例外：/work/[id]/、/works/[category]/、/works/client/[client]/、
 * /works/content/[contentType]/ 這幾個路徑型網址仍然保留產生（見對應的
 * page.tsx），純粹是給「已經存在的舊連結／社群分享」相容用，網站自己不會
 * 主動連到這些路徑。
 */

export function workHref(id: string): string {
  return `/work/?id=${encodeURIComponent(id)}`;
}

export function categoryHref(key: string): string {
  return `/works/?industry=${encodeURIComponent(key)}`;
}

export function clientHref(name: string): string {
  return `/works/?client=${encodeURIComponent(name)}`;
}

export function contentTypeHref(key: string): string {
  return `/works/?content=${encodeURIComponent(key)}`;
}
