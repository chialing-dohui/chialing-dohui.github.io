-- ============================================================================
-- phase4_schema_additions.sql
-- Phase 4 作品管理CRUD開發新增的3個小修改，整合成一份方便一次執行
-- （對應 migrations/0010、0011、0012，內容逐字相同，純粹方便貼上）
--
-- 這是造成您測試「新增作品」時顯示「儲存失敗」的真正原因：後台程式碼已經
-- 開發好要用這幾個新欄位，但資料庫實際上還沒有這幾個欄位，所以 Supabase
-- 擋下寫入請求。請在 SQL Editor 執行這一份（不需要重新初始化整個資料庫，
-- 這裡全部是 add column if not exists，不會影響現有的8支作品或其他資料）。
-- ============================================================================

-- 0010：手動歷史觀看數（不綁定平台，典藏作品用）
alter table works add column if not exists manual_historical_view_count bigint;
comment on column works.manual_historical_view_count is
  '不綁定平台的手動歷史觀看數（例如作品已在原平台典藏/下架，但保留曾經的觀看數記錄）。與 instagram_view_count／youtube_view_count 分開計算、分開顯示。';

-- 0011：產業分類新增顯示/隱藏設定（比照內容類型既有做法），並讓後台能新增/刪除分類
alter table categories add column if not exists is_visible boolean not null default true;

-- 0012：Instagram／YouTube 各自獨立的「平台影片狀態」
alter table works add column if not exists instagram_status text not null default 'public'
  check (instagram_status in ('public', 'archived', 'private'));
alter table works add column if not exists youtube_status text not null default 'public'
  check (youtube_status in ('public', 'archived', 'private'));
comment on column works.instagram_status is 'Instagram影片平台狀態：public=公開／archived=典藏／private=非公開';
comment on column works.youtube_status is 'YouTube影片平台狀態：public=公開／archived=典藏／private=非公開';
