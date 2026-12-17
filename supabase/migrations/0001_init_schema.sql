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

  video_url text not null unique, -- 讓匯入腳本可以用 video_url 當作重複匯入時的判斷依據（upsert）
  platform text not null default 'Instagram' check (platform in ('Instagram', 'YouTube', 'TikTok', 'Other')),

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

  -- 數據（「目前最新值」，歷史快照另外存在 work_metrics_history）
  view_count bigint not null default 0,
  like_count bigint,
  comment_count bigint,                     -- 現有8支作品皆未知，先允許 NULL，不可用 0 冒充「已確認為0」
  share_count bigint,
  save_count bigint,

  data_source text not null default 'manual' check (data_source in ('manual', 'api_auto')),
  last_synced_at timestamptz,

  display_order int not null default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_works_category on works(category_id);
create index if not exists idx_works_series on works(series_id);
create index if not exists idx_works_status on works(status);
create index if not exists idx_works_view_count on works(view_count desc);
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
-- ----------------------------------------------------------------------------
create table if not exists work_metrics_history (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references works(id) on delete cascade,
  recorded_at timestamptz not null default now(),
  view_count bigint,
  like_count bigint,
  comment_count bigint,
  share_count bigint,
  save_count bigint,
  data_source text not null default 'manual' check (data_source in ('manual', 'api_auto'))
);

create index if not exists idx_metrics_history_work_time on work_metrics_history(work_id, recorded_at desc);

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
