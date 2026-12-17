-- ============================================================================
-- 0001_init_schema.sql
-- Portfolio CMS — 初始資料庫結構
--
-- 對應文件：PROJECT_PLAN.md 第5節「作品資料庫欄位規劃」
-- 這份檔案只是 SQL「設計圖」，目前還沒有套用到任何 Supabase 專案上。
-- 等您建立好 Supabase 專案後，依照 supabase/README.md 的步驟，
-- 用 Supabase 後台的 SQL Editor 貼上執行，或用 Supabase CLI `supabase db push` 套用即可。
-- ============================================================================

create extension if not exists "pgcrypto"; -- 提供 gen_random_uuid()

-- ----------------------------------------------------------------------------
-- 1. categories：四大主分類（固定4筆，見 0003_seed_categories.sql）
-- ----------------------------------------------------------------------------
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,                 -- film_media / brand_commercial / personal_life / public_affairs
  display_name_short text not null,         -- 選單顯示用短名稱，如「影視娛樂」
  display_name_full text not null,          -- 詳情頁顯示用完整說明
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. tags：次要標籤（可自由新增）
-- ----------------------------------------------------------------------------
create table if not exists tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. project_series：特殊企劃系列（PROJECT_PLAN v0.4 新增）
-- ----------------------------------------------------------------------------
create table if not exists project_series (
  id uuid primary key default gen_random_uuid(),
  series_name text not null,
  description text,
  cover_image_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. works：作品主表
-- ----------------------------------------------------------------------------
create table if not exists works (
  id uuid primary key default gen_random_uuid(),
  title text not null,

  -- 分類：一般作品依四大分類；特殊企劃作品可留空（見 project_type）
  category_id uuid references categories(id) on delete set null,

  summary text,                             -- 簡短摘要（現有網站那種1-2句話描述）

  -- 影片連結與數據（PROJECT_PLAN.md Phase 4）：Instagram／YouTube 各自獨立存一組網址＋數據，
  -- 不合併計算、不互相覆蓋。排行榜只依 instagram_view_count 排序。
  -- 允許只有其中一個平台、兩個都有，或兩個都沒有（例如典藏影片改放 other_url）。
  instagram_url text unique,
  instagram_view_count bigint,              -- null＝完全沒有這個平台的數據，不可用 0 冒充「已確認為0」
  instagram_data_source text check (instagram_data_source in ('manual', 'api_auto')),
  instagram_last_synced_at timestamptz,     -- 只有 API 同步成功時才更新；同步失敗要保留上一次成功的值與時間

  youtube_url text unique,
  youtube_view_count bigint,
  youtube_data_source text check (youtube_data_source in ('manual', 'api_auto')),
  youtube_last_synced_at timestamptz,

  -- 不屬於 Instagram／YouTube 的其他連結（例如典藏影片只有 Google Drive 分享連結），
  -- 純粹提供「前往觀看」用，不參與任何排行榜或數據統計。
  other_url text,

  cover_image_url text,

  -- 發布日期：現有8支作品日期精確度不一（有的只到年），用 precision 欄位標記
  published_at date,
  published_at_precision text check (published_at_precision in ('day', 'month', 'year')),

  is_featured boolean not null default false,

  -- 特殊企劃（PROJECT_PLAN v0.4）：四大分類維持不變，這是額外加掛的展示類型
  project_type text not null default 'standard' check (project_type in ('standard', 'special_project')),
  series_id uuid references project_series(id) on delete set null,

  status text not null default 'draft' check (status in ('draft', 'published')),

  -- 客戶名稱：v0.4 決定一律直接公開顯示，不設計隱藏/開關欄位
  client_name text,

  -- 按讚／留言／分享／收藏目前不分平台（只有觀看數需要依需求分開 IG／YouTube），
  -- 現有8支作品大多未知，先允許 NULL，不可用 0 冒充「已確認為0」
  like_count bigint,
  comment_count bigint,
  share_count bigint,
  save_count bigint,

  display_order int not null default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_works_category on works(category_id);
create index if not exists idx_works_series on works(series_id);
create index if not exists idx_works_status on works(status);
create index if not exists idx_works_instagram_view_count on works(instagram_view_count desc);
create index if not exists idx_works_published_at on works(published_at desc);

-- ----------------------------------------------------------------------------
-- 5. work_tags：作品 ↔ 標籤 多對多關聯表
-- ----------------------------------------------------------------------------
create table if not exists work_tags (
  work_id uuid not null references works(id) on delete cascade,
  tag_id uuid not null references tags(id) on delete cascade,
  primary key (work_id, tag_id)
);

-- ----------------------------------------------------------------------------
-- 6. work_outcomes：條列式專案成果
-- ----------------------------------------------------------------------------
create table if not exists work_outcomes (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references works(id) on delete cascade,
  category text not null check (
    category in ('project_goal', 'creative_strategy', 'my_role', 'actual_result', 'highlight')
  ),
  content text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_work_outcomes_work on work_outcomes(work_id);

-- ----------------------------------------------------------------------------
-- 7. series_images：企劃系列的額外圖片（花絮/幕後照片）
-- ----------------------------------------------------------------------------
create table if not exists series_images (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references project_series(id) on delete cascade,
  image_url text not null,
  caption text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_series_images_series on series_images(series_id);

-- ----------------------------------------------------------------------------
-- 8. work_metrics_history：數據歷史快照（用於排行榜近7/30/90天篩選）
-- 每筆快照標記屬於哪個平台（instagram／youtube），因為兩個平台數據不合併計算。
-- ----------------------------------------------------------------------------
create table if not exists work_metrics_history (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references works(id) on delete cascade,
  platform text not null check (platform in ('instagram', 'youtube')),
  recorded_at timestamptz not null default now(),
  view_count bigint,
  like_count bigint,
  comment_count bigint,
  share_count bigint,
  save_count bigint,
  data_source text not null default 'manual' check (data_source in ('manual', 'api_auto'))
);

create index if not exists idx_metrics_history_work_platform_time
  on work_metrics_history(work_id, platform, recorded_at desc);

-- ----------------------------------------------------------------------------
-- updated_at 自動更新 trigger（works / project_series 共用）
-- ----------------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_works_updated_at on works;
create trigger trg_works_updated_at
  before update on works
  for each row execute function set_updated_at();

drop trigger if exists trg_project_series_updated_at on project_series;
create trigger trg_project_series_updated_at
  before update on project_series
  for each row execute function set_updated_at();
