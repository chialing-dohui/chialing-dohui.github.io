# 作品資料匯入腳本

## `import-works.mjs`

把 `migration-assets/works-import-template.csv`（您在 `PORTFOLIO_MIGRATION.md` 確認過的8支真實作品資料）寫入 Supabase 的 `works` 表。

**前置條件**：
1. 已經依 `../../supabase/README.md` 建立 Supabase 專案、依序套用 `0001`～`0008` 全部 migration SQL（尤其是 `0003_seed_categories.sql`、`0007_content_types.sql`，因為這支腳本要用分類／內容類型名稱去對應 `categories`／`content_types` 表）。
2. `web/.env.local` 已經設定好 `NEXT_PUBLIC_SUPABASE_URL` 和 `SUPABASE_SERVICE_ROLE_KEY`。

**執行方式**（在 `web/` 目錄下）：

```bash
export $(grep -v '^#' .env.local | xargs) && node scripts/import-works.mjs
```

**這支腳本會做什麼**：
- 讀取 CSV 裡的8支作品，寫入（或更新）`works` 表——大部分作品用 `instagram_url` 判斷是否重複；work-04 這類沒有 Instagram／YouTube 連結的典藏影片改用標題判斷
- 分類：依 CSV 的 `suggested_category` 文字對應到四大分類；若是特殊企劃（work-06）或無法辨識，分類留空，不猜測
- 留言數/分享數/收藏數：CSV 裡標示「待確認」的一律存成 `NULL`，不會用 0 冒充
- **狀態一律設為「草稿」（draft）**：不論 CSV 裡現況是否已是精選/已發佈，這支腳本都先存草稿，避免未經您最終確認的分類/精選判斷直接曝光在前台——請匯入後到後台檢查每一筆資料，確認無誤後再手動改成「已發佈」
- 不會建立或連結「特殊企劃系列」（`project_series`）——work-06 的系列細節由您之後在後台自行建立，這裡不會自動生成或猜測系列名稱/介紹
- 內容類型：依 CSV 的 `content_type_key` 對應到 `content_types` 表（暫定分類，您之後可在後台「內容類型管理」調整）
- 次要內容標籤：CSV 的 `secondary_tags` 欄位（多個標籤用「｜」分隔），會自動寫入 `tags`／`work_tags` 表
- 業主：CSV 裡出現過的每個業主名稱，會確保在 `clients` 表都有一筆對應資料（沒有就新增，已存在的不會覆蓋您在後台調整過的排序/Logo/首頁顯示設定）

**可以重複執行**：如果您之後修改了 CSV（例如確認了某支作品的最終分類），直接重新執行這支腳本即可更新對應的那幾筆資料，不會造成重複。
