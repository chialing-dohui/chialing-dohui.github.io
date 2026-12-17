-- ============================================================================
-- 0008_clients_and_settings.sql
-- 業主 Logo／頭像管理 ＋ 首頁展示數量／合作洽詢文案等後台可調設定
--
-- 白話說明：這是「增量」migration——只新增東西，不會刪除或覆蓋任何現有資料表、
-- 欄位或資料列，即使您已經執行過 0001～0007，接著執行這份檔案也是安全的。
--
-- 業主原本只是 works.client_name 這個純文字欄位（依此即時彙整出「業主清單」，
-- 不是另一張表）。現在要讓業主「有自己的 Logo／頭像、排序、首頁顯示開關」，
-- 所以新增一張 clients 表，用「名稱」跟 works.client_name 對應——
-- works.client_name 完全不變動，不會動到既有作品資料。
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. clients：業主詳細資料（Logo／頭像／排序／首頁顯示），用 name 跟
--    works.client_name 對應（不是外鍵，因為 client_name 是自由文字輸入，
--    這樣新增作品時隨手打業主名稱也不會因為外鍵限制而失敗）。
-- ----------------------------------------------------------------------------
create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  logo_url text,                                -- 沒有上傳時，前台用名稱縮寫當備援，不自行生成圖片
  sort_order int not null default 0,
  show_on_homepage boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_clients_sort on clients(sort_order);

drop trigger if exists trg_clients_updated_at on clients;
create trigger trg_clients_updated_at
  before update on clients
  for each row execute function set_updated_at();

alter table clients enable row level security;

create policy "clients_public_read" on clients
  for select using (true);
create policy "clients_admin_write" on clients
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- 注意：這裡不預先從 works 彙整業主名稱塞進 clients——因為照 supabase/README.md
-- 的步驟順序，這份 migration 套用時 works 表通常還是空的（作品資料是最後一步
-- 用 scripts/import-works.mjs 匯入）。改成由匯入腳本在寫入作品的同時，
-- 一併把業主名稱 upsert 進 clients 表，確保順序正確、資料不會遺漏。
-- 您之後可以在後台「業主管理」調整排序、上傳 Logo、設定首頁顯示與否。

-- ----------------------------------------------------------------------------
-- 2. site_settings：新增首頁展示數量、合作洽詢文案／標籤欄位（增量新增欄位）
-- ----------------------------------------------------------------------------
alter table site_settings add column if not exists ranking_display_count int not null default 8;
alter table site_settings add column if not exists latest_display_count int not null default 8;
alter table site_settings add column if not exists contact_intro_text text;
alter table site_settings add column if not exists contact_tags text[] not null default '{}';

update site_settings set
  contact_intro_text = coalesce(contact_intro_text, '歡迎短影音製作、品牌行銷、內容企劃與企業培訓合作。'),
  contact_tags = case when contact_tags = '{}' then array[
    '短影音專案', '長期社群合作', '品牌行銷與創意業配',
    '商業廣告製作', '公共議題企劃', '企業培訓與講座'
  ] else contact_tags end
where id = '00000000-0000-0000-0000-000000000002';

-- ----------------------------------------------------------------------------
-- 3. works：備份影片網址欄位沿用既有的 other_url（0001就有），不需要新欄位；
--    典藏／非公開狀態沿用既有的 status（draft/published）＋ instagram_data_source／
--    youtube_data_source 的 'manual' 標記即可代表「典藏」，不新增第三種狀態，
--    避免跟既有的草稿／發布邏輯互相打架。
-- ----------------------------------------------------------------------------
