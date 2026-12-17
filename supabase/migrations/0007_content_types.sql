-- ============================================================================
-- 0007_content_types.sql
-- 「內容類型」分類系統（BROWSE BY CONTENT）＋ 次要內容標籤串接
--
-- 白話說明：這是「增量」migration——只新增東西，不會刪除或覆蓋任何現有資料表、
-- 欄位或資料列。即使您已經執行過 0001～0006，直接接著執行這份檔案也是安全的。
--
-- 三套分類彼此獨立：
--   - 產業分類（categories，既有）：works.category_id
--   - 合作業主（既有）：works.client_name（純文字欄位，不是另一張表）
--   - 內容類型（本檔案新增）：works.primary_content_type_id（主要，單一）
--                           ＋ work_tags／tags（次要，可複選，這兩張表其實
--                             0001_init_schema.sql 就建立好了，只是之前沒有
--                             實際使用，這裡才開始真正串接）
--
-- 套用順序：請在 0001～0006 都執行完之後，最後執行這份檔案。
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. content_types：BROWSE BY CONTENT 的七大分類，後台「內容類型管理」可編輯
-- ----------------------------------------------------------------------------
create table if not exists content_types (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,            -- 固定英文代稱，用於網址 /works/content/[key]
  name_zh text not null,
  name_en text not null,
  icon text,                           -- 簡單的符號／emoji 字元，純文字欄位，後台可直接改
  sort_order int not null default 0,
  is_visible boolean not null default true,  -- 後台「顯示／隱藏」開關
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_content_types_sort on content_types(sort_order);

drop trigger if exists trg_content_types_updated_at on content_types;
create trigger trg_content_types_updated_at
  before update on content_types
  for each row execute function set_updated_at();

alter table content_types enable row level security;

create policy "content_types_public_read" on content_types
  for select using (is_visible or auth.role() = 'authenticated');
create policy "content_types_admin_write" on content_types
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- 2. works：新增「主要內容類型」欄位（增量新增，不影響既有欄位與資料）
-- ----------------------------------------------------------------------------
alter table works add column if not exists primary_content_type_id uuid references content_types(id) on delete set null;

create index if not exists idx_works_primary_content_type on works(primary_content_type_id);

-- ----------------------------------------------------------------------------
-- 3. 種子資料：七大內容類型，依指定順序
-- ----------------------------------------------------------------------------
insert into content_types (key, name_zh, name_en, icon, sort_order)
values
  ('creative_concepts', '創意企劃',       'Creative Concepts',       '✦', 1),
  ('commercial_ads',    '商業廣告／導購',  'Commercial Ads',          '▲', 2),
  ('brand_product',     '品牌／產品開箱',  'Brand & Product',        '◆', 3),
  ('lifestyle',         '人物／生活紀實',  'Lifestyle',               '○', 4),
  ('events_bts',        '活動／幕後花絮',  'Events & BTS',           '▣', 5),
  ('explainers',        '知識／議題解說',  'Explainers',              'ℹ', 6),
  ('interviews',        '訪談／人物故事',  'Interviews & Stories',    '✎', 7)
on conflict (key) do nothing;

-- ----------------------------------------------------------------------------
-- 4. 次要內容標籤常用詞——先放進既有的 tags 表，方便後台下拉/勾選直接使用，
--    您之後仍可自由新增其他標籤，這份清單不是封閉限制。
-- ----------------------------------------------------------------------------
insert into tags (name)
values
  ('Cover'), ('二創'), ('創意業配'), ('迷因'),
  ('產品開箱'), ('廣告投放'), ('品牌日常'),
  ('個人日常'), ('藝人跟拍'), ('活動花絮'), ('政策解說')
on conflict (name) do nothing;
