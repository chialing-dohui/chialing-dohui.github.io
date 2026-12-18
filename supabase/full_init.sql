-- ============================================================================
-- full_init.sql
-- 完整初始化 SQL——給「全新、空的」Supabase 專案直接在 SQL Editor 執行用
--
-- 這份檔案不是另一個獨立的 migration，而是把 migrations/0001～0008 這8份
-- 檔案依正確順序整合成同一份，方便您在 Supabase 後台的 SQL Editor 一次貼上、
-- 一次執行，不需要分8次複製貼上。內容跟8份 migrations 逐字相同，只是合併在
-- 一起，日後 migrations/ 資料夾裡新增 0009、0010...時，這份檔案不會自動更新，
-- 届時請讓我重新整合一份新的。
--
-- 使用時機：只在資料庫「完全是空的」（public schema 底下還沒有任何資料表）
-- 時使用。如果您之前已經執行過部分 migrations，請改成只補執行缺少的那幾份
-- 編號檔案（migrations/000X_*.sql），不要整份重複執行。
--
-- 執行方式：Supabase 後台左側選單 → SQL Editor → New query →
-- 把這份檔案全部內容貼進去 → 按 Run → 確認畫面顯示 Success。
-- ============================================================================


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


-- ============================================================================
-- 0002_rls_policies.sql
-- Row Level Security（資料存取權限）規劃
--
-- 白話說明：RLS 就是「資料庫自己設的門禁」——不管前端程式碼寫得多嚴謹，
-- 只要資料庫這層權限沒鎖好，有心人還是可能直接繞過網站、用 API 亂改資料。
-- 這份規劃的核心邏輯很單純：
--
--   - 這個網站「不開放註冊」，從頭到尾只會有您一組後台帳號。
--   - 所以「有沒有登入（authenticated）」本身，就等於「是不是管理者」，
--     不需要額外比對 email 或建立一張複雜的「管理者名單」表。
--   - 一般訪客（沒有登入，Supabase 稱為 anon）→ 只能「讀取」已發佈的內容。
--   - 您登入後台（authenticated）→ 可以新增/編輯/刪除所有內容，也能看到草稿。
-- ============================================================================

alter table categories           enable row level security;
alter table tags                 enable row level security;
alter table project_series       enable row level security;
alter table works                enable row level security;
alter table work_tags            enable row level security;
alter table work_outcomes        enable row level security;
alter table series_images        enable row level security;
alter table work_metrics_history enable row level security;

-- ----------------------------------------------------------------------------
-- categories／tags：公開讀取（分類與標籤本身沒有隱私疑慮）；只有登入者可寫
-- ----------------------------------------------------------------------------
create policy "categories_public_read" on categories
  for select using (true);
create policy "categories_admin_write" on categories
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "tags_public_read" on tags
  for select using (true);
create policy "tags_admin_write" on tags
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- project_series：只公開「已發佈」的系列；草稿只有登入者看得到
-- ----------------------------------------------------------------------------
create policy "series_public_read_published" on project_series
  for select using (status = 'published' or auth.role() = 'authenticated');
create policy "series_admin_write" on project_series
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "series_images_public_read" on series_images
  for select using (
    auth.role() = 'authenticated'
    or exists (
      select 1 from project_series ps
      where ps.id = series_images.series_id and ps.status = 'published'
    )
  );
create policy "series_images_admin_write" on series_images
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- works：只公開「已發佈」的作品；草稿只有登入者看得到
-- ----------------------------------------------------------------------------
create policy "works_public_read_published" on works
  for select using (status = 'published' or auth.role() = 'authenticated');
create policy "works_admin_write" on works
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "work_tags_public_read" on work_tags
  for select using (
    auth.role() = 'authenticated'
    or exists (select 1 from works w where w.id = work_tags.work_id and w.status = 'published')
  );
create policy "work_tags_admin_write" on work_tags
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "work_outcomes_public_read" on work_outcomes
  for select using (
    auth.role() = 'authenticated'
    or exists (select 1 from works w where w.id = work_outcomes.work_id and w.status = 'published')
  );
create policy "work_outcomes_admin_write" on work_outcomes
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- work_metrics_history：數據歷史屬於內部經營資料，只有登入的管理者看得到/寫得到
-- （前台排行榜用的「目前瀏覽數」讀的是 works.view_count，不需要直接查這張表）
-- ----------------------------------------------------------------------------
create policy "metrics_history_admin_only" on work_metrics_history
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ============================================================================
-- 重要提醒：
-- 1. 這份專案「不開放公開註冊」——後台沒有註冊頁面，管理者帳號由您自己
--    在 Supabase 後台手動建立（步驟見 supabase/README.md），所以
--    「有登入 = 是管理者」這個假設在這個專案裡是安全的。
-- 2. 如果未來這個網站需要「多位管理者、權限分級」，屆時要在這裡
--    改成比對一張 admins 白名單表，而不是只看有沒有登入。目前用不到。
-- ============================================================================


-- ============================================================================
-- 0003_seed_categories.sql
-- 四大主分類種子資料（對應 PROJECT_PLAN.md 第4.1節，已與您確認定案的真實分類名稱）
-- 這是唯一「寫死」在 migration 裡的內容資料——因為四大分類是固定的、已確認的
-- 架構決策，不是作品內容，所以不算是捏造資料。
--
-- 2026-12-17 修正：display_name_full 原本誤植成比前台卡片設計稿更長的敘述文字
-- （例如「品牌／產品開箱、活動紀錄、品牌日常」），導致卡片文字被截斷；已改回
-- 跟 web/src/lib/works-data.ts 本機備援資料一致、原本確認定案的簡短版本。
-- ============================================================================

insert into categories (key, display_name_short, display_name_full, sort_order)
values
  ('film_media',        '影視娛樂', '節目／影視推廣', 1),
  ('brand_commercial',  '品牌商業', '品牌／商業合作', 2),
  ('personal_life',     '個人生活', '個人／生活風格', 3),
  ('public_affairs',    '公共議題', '政策／公共議題', 4)
on conflict (key) do nothing;


-- ============================================================================
-- 0004_storage_setup.sql
-- Supabase Storage：作品封面／系列花絮圖片上傳用的儲存空間
--
-- 白話說明：Storage 就是 Supabase 內建的「檔案空間」，給後台「上傳、更換作品封面」
-- 這個功能使用。這裡建立一個叫 media 的公開儲存桶（bucket）：
--   - 任何人都能「讀取」裡面的圖片（跟現在網站的圖片一樣，本來就是公開素材，
--     不是需要保護的隱私資料）。
--   - 只有登入的管理者（您）能「上傳／更新／刪除」檔案。
-- 套用順序：請在 0001～0003 都執行完之後，最後執行這份檔案。
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "media_public_read" on storage.objects
  for select using (bucket_id = 'media');

create policy "media_admin_insert" on storage.objects
  for insert with check (bucket_id = 'media' and auth.role() = 'authenticated');

create policy "media_admin_update" on storage.objects
  for update using (bucket_id = 'media' and auth.role() = 'authenticated')
  with check (bucket_id = 'media' and auth.role() = 'authenticated');

create policy "media_admin_delete" on storage.objects
  for delete using (bucket_id = 'media' and auth.role() = 'authenticated');


-- ============================================================================
-- 0005_profile_schema.sql
-- 「個人品牌管理／ABOUT ME」資料結構（PROJECT_PLAN.md 第18節）
--
-- 白話說明：首頁 ABOUT ME 區塊跟獨立「關於我」頁面共用同一份資料，
-- 這裡只會有「一筆」個人簡介資料（不是一張作品列表那種多筆資料），
-- 所以用一個固定的 id（PROFILE_SINGLETON_ID）讓程式永遠查詢同一筆，
-- 不需要另外設計「哪一筆是目前生效的」邏輯。
-- ============================================================================

create table if not exists site_profile (
  id uuid primary key default '00000000-0000-0000-0000-000000000001',

  name_zh text not null,                    -- 中文姓名，例如「張嘉玲」
  name_en text not null,                    -- 英文／品牌名，例如「Chialing +0」
  title_primary text not null,              -- 專業定位，例如「短影音編導｜創意企劃｜內容策略」
  subtitle text,                            -- 副標題（目前文案沒有用到，保留給未來使用，可留空）

  -- 個人簡介：可編輯多段文字，每一段是陣列裡的一個字串
  bio_paragraphs text[] not null default '{}',

  -- 目前職務及合作對象，獨立於一般簡介之外單獨顯示
  -- 可用 [連結文字](網址) 這種簡單語法標記超連結，例如：
  -- 「...以及 [《大誌》The Big Issue Taiwan](https://medium.com/thebigissue) 商業評論專欄作家。」
  current_role_text text,

  avatar_url text,                          -- 虛擬人物圖片網址（Storage 上傳後的公開網址，或本機備援路徑）

  status text not null default 'draft' check (status in ('draft', 'published')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_profile_updated_at on site_profile;
create trigger trg_site_profile_updated_at
  before update on site_profile
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- profile_cases：代表合作案例（可新增/編輯/刪除/排序）
-- client_name 是選填的對應欄位：如果剛好等於 works.client_name 裡的某個業主名稱
-- （前端會自動去掉《》書名號比對），前台會顯示成可點擊的業主標籤連去該業主作品頁；
-- 對不到既有業主的案例（例如還沒有作品頁的合作對象）就顯示成一般、不可點擊的標籤。
-- ----------------------------------------------------------------------------
create table if not exists profile_cases (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references site_profile(id) on delete cascade,
  label text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (profile_id, sort_order) -- 順便讓種子資料可以安全重複執行（on conflict 判斷依據）
);

create index if not exists idx_profile_cases_profile on profile_cases(profile_id, sort_order);

-- ----------------------------------------------------------------------------
-- profile_experience：過往經歷（可新增/編輯/刪除/排序）
-- ----------------------------------------------------------------------------
create table if not exists profile_experience (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references site_profile(id) on delete cascade,
  content text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (profile_id, sort_order)
);

create index if not exists idx_profile_experience_profile on profile_experience(profile_id, sort_order);

-- ----------------------------------------------------------------------------
-- RLS：邏輯跟 works 一樣——只公開「已發佈」的內容，草稿只有登入的管理者看得到；
-- 新增/編輯/刪除一律限管理者（已登入）。
-- ----------------------------------------------------------------------------
alter table site_profile       enable row level security;
alter table profile_cases      enable row level security;
alter table profile_experience enable row level security;

create policy "site_profile_public_read_published" on site_profile
  for select using (status = 'published' or auth.role() = 'authenticated');
create policy "site_profile_admin_write" on site_profile
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "profile_cases_public_read" on profile_cases
  for select using (
    auth.role() = 'authenticated'
    or exists (select 1 from site_profile p where p.id = profile_cases.profile_id and p.status = 'published')
  );
create policy "profile_cases_admin_write" on profile_cases
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "profile_experience_public_read" on profile_experience
  for select using (
    auth.role() = 'authenticated'
    or exists (select 1 from site_profile p where p.id = profile_experience.profile_id and p.status = 'published')
  );
create policy "profile_experience_admin_write" on profile_experience
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- 種子資料：您提供的正式文案，直接寫入一筆「已發佈」資料，套用 migration 後
-- 前台立刻就能讀到跟本機備援資料一致的內容（不是空白、不用等您在後台重新輸入一次）。
-- 之後您在後台編輯並發布，會直接更新這同一筆資料。
-- ----------------------------------------------------------------------------
insert into site_profile (id, name_zh, name_en, title_primary, bio_paragraphs, current_role_text, avatar_url, status)
values (
  '00000000-0000-0000-0000-000000000001',
  '張嘉玲',
  'Chialing +0',
  '短影音編導｜創意企劃｜內容策略',
  array[
    '加個零文化傳播有限公司創辦人，經營行銷自媒體[《加個零社群觀察》](https://www.instagram.com/dohui_diary/)，專注於社群內容策略、短影音創意及品牌溝通，偶爾開課、賣賣東西。',
    '從新聞媒體、影視娛樂、品牌行銷到政治公共議題，擅長將社群洞察轉化為內容創意。'
  ],
  '目前擔任苗博雅議員、立委吳沛憶的社群短影音企劃與執行，以及 [《大誌》The Big Issue Taiwan](https://medium.com/thebigissue) 商業評論專欄作家。',
  '/images/avatar-pluszero.png',
  'published'
)
on conflict (id) do update set
  name_zh = excluded.name_zh,
  name_en = excluded.name_en,
  title_primary = excluded.title_primary,
  bio_paragraphs = excluded.bio_paragraphs,
  current_role_text = excluded.current_role_text,
  avatar_url = excluded.avatar_url,
  status = excluded.status;

insert into profile_cases (profile_id, label, sort_order) values
  ('00000000-0000-0000-0000-000000000001', '苗博雅', 0),
  ('00000000-0000-0000-0000-000000000001', '《夜市王》', 1),
  ('00000000-0000-0000-0000-000000000001', '《大嘻哈時代2》', 2),
  ('00000000-0000-0000-0000-000000000001', '《誰先愛上他的》', 3)
on conflict (profile_id, sort_order) do nothing;

insert into profile_experience (profile_id, content, sort_order) values
  ('00000000-0000-0000-0000-000000000001', '寰宇國際新聞《范琪斐的寰宇漫遊》共同製作人兼節目主持人', 0),
  ('00000000-0000-0000-0000-000000000001', '民視助理記者', 1),
  ('00000000-0000-0000-0000-000000000001', '柯文哲2014競選團隊', 2),
  ('00000000-0000-0000-0000-000000000001', '《今周刊》社群營運', 3),
  ('00000000-0000-0000-0000-000000000001', '公部門及企業社群行銷講師', 4)
on conflict (profile_id, sort_order) do nothing;


-- ============================================================================
-- 0006_site_settings.sql
-- 「課程招生公告」與「聯絡資訊」資料結構
--
-- 白話說明：首頁最上方的課程公告橫幅，跟「聯絡」頁的 email／Instagram／Threads，
-- 目前是寫死在程式碼裡的（要改就得改程式碼、重新部署）。這份 migration 把這兩塊
-- 改成跟 site_profile 一樣的「單一列」資料表，之後在後台就能直接編輯、儲存後
-- 立刻生效，不需要改程式碼或重新部署。
--
-- 套用順序：請在 0001～0005 都執行完之後，最後執行這份檔案。
-- ============================================================================

create table if not exists site_settings (
  id uuid primary key default '00000000-0000-0000-0000-000000000002'::uuid,

  -- 課程招生公告（首頁最上方橫幅）
  announcement_enabled boolean not null default true,   -- 關閉時整條橫幅不顯示
  announcement_text text,
  announcement_url text,

  -- 聯絡資訊（「聯絡」頁）
  contact_tagline text,
  contact_email text,
  contact_instagram_url text,
  contact_threads_url text,

  status text not null default 'draft' check (status in ('draft', 'published')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on site_settings;
create trigger trg_site_settings_updated_at
  before update on site_settings
  for each row execute function set_updated_at();

alter table site_settings enable row level security;

create policy "site_settings_public_read_published" on site_settings
  for select using (status = 'published' or auth.role() = 'authenticated');
create policy "site_settings_admin_write" on site_settings
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- 種子資料：沿用目前正式網站上「寫死」的真實內容，套用後立即可用，
-- 不需要您重新輸入一次。之後要改，直接在後台「網站設定」編輯即可。
insert into site_settings (
  id, announcement_enabled, announcement_text, announcement_url,
  contact_tagline, contact_email, contact_instagram_url, contact_threads_url,
  status
)
values (
  '00000000-0000-0000-0000-000000000002',
  true,
  '✦ 2027短影音課程 北中南開課中! →',
  'https://dohuidiary.pocketsite.app/',
  '歡迎一切有趣及合理的合作',
  'chialing@pluszeroplanet.tw',
  'https://www.instagram.com/dohui_diary/',
  'https://www.threads.com/@dohui_diary',
  'published'
)
on conflict (id) do nothing;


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


-- ============================================================================
-- 0009_api_grants.sql
-- API（PostgREST）資料表存取授權
--
-- 白話說明：0002／0005～0008 的 RLS 規則只決定「哪些『列』可以被看到/修改」，
-- 但 PostgREST（Supabase 對外的 REST API）在檢查 RLS 之前，會先檢查
-- PostgreSQL 資料庫本身有沒有「GRANT」這一層最基本的資料表存取權限給
-- anon（訪客）／authenticated（登入的管理者）這兩個角色。
--
-- 如果這一層 GRANT 沒有設定，即使 RLS 規則完全正確，API 仍然會回報
-- 「permission denied for table ...」，資料表形同無法存取。
--
-- 一般 Supabase 專案建立時會自動設定好這層權限；這份檔案是為了避免遇到
-- 專案初始化時這層權限沒有自動套用的情況（實際遇過，不只 anon／authenticated，
-- 連 service_role 這個「後台匯入腳本用、略過RLS」的角色也同樣遇到
-- permission denied，一併在這份檔案修正），把 14 張資料表明確地、逐一地
-- 授權，確保跟 0002／0005～0008 的 RLS 設計完全對應：
--   - 訪客（anon）：只給「讀取」權限的表才給 SELECT；
--     work_metrics_history 本來就是「只有登入才能看」，anon 不給任何權限。
--   - 登入的管理者（authenticated）：全部14張表都給 SELECT/INSERT/UPDATE/DELETE，
--     實際上能不能動到某一筆資料，仍然由 RLS 規則把關，這裡只是先打開
--     「資料表層級」的門，不是放寬安全性。
--   - service_role（匯入腳本／Supabase後台專用，本來就設計成略過RLS）：
--     全部14張表給完整存取，這是 Supabase 官方預設就會給 service_role 的權限，
--     不是這份檔案額外放寬的範圍；一般正常建立的 Supabase 專案不需要手動
--     授權這一段，這裡列出純粹是因為這個專案初始化時沒有自動套用。
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- 訪客（anon）：只需要讀取——對應 0002／0005～0008 每張表的 public_read 類型政策
grant select on
  categories,
  tags,
  project_series,
  works,
  work_tags,
  work_outcomes,
  series_images,
  site_profile,
  profile_cases,
  profile_experience,
  site_settings,
  content_types,
  clients
to anon;

-- 登入的管理者（authenticated）：14張表全部給完整存取，實際範圍仍由 RLS 把關
grant select, insert, update, delete on
  categories,
  tags,
  project_series,
  works,
  work_tags,
  work_outcomes,
  series_images,
  work_metrics_history,
  site_profile,
  profile_cases,
  profile_experience,
  site_settings,
  content_types,
  clients
to authenticated;

-- service_role（匯入腳本／Supabase後台專用）：14張表全部給完整存取，本來就
-- 設計成略過RLS，這是 Supabase 官方預設會給的權限，這裡只是補上這個專案
-- 初始化時沒有自動套用的部分
grant select, insert, update, delete on
  categories,
  tags,
  project_series,
  works,
  work_tags,
  work_outcomes,
  series_images,
  work_metrics_history,
  site_profile,
  profile_cases,
  profile_experience,
  site_settings,
  content_types,
  clients
to service_role;

-- 這份專案所有資料表的主鍵都是 uuid（gen_random_uuid()），沒有使用自動遞增的
-- serial/sequence 欄位，所以不需要額外 grant 任何 sequence 權限。


-- ============================================================================
-- 0010_manual_historical_views.sql
-- 新增「手動歷史觀看數」欄位
--
-- 白話說明：少數作品（例如已經典藏、Instagram／YouTube 兩個平台都不再公開
-- 的影片）仍然有一個確實發生過、您記得的觀看數字，但這個數字並不屬於
-- Instagram 或 YouTube 任何一個「目前還在運作」的平台——如果硬塞進
-- instagram_view_count 或 youtube_view_count，會讓人誤以為這支作品在
-- 該平台上有對應的、可查證的數據來源。
--
-- 這裡新增一個獨立、不綁定任何平台的欄位，專門存這種「有數字、但不屬於
-- 單一現存平台」的歷史觀看數，語意上更準確，也不會跟既有的IG/YT數據混在一起。
-- ============================================================================

alter table works add column if not exists manual_historical_view_count bigint;

comment on column works.manual_historical_view_count is
  '不綁定平台的手動歷史觀看數（例如作品已在原平台典藏/下架，但保留曾經的觀看數記錄）。與 instagram_view_count／youtube_view_count 分開計算、分開顯示。';


-- ============================================================================
-- 0011_category_visibility.sql
-- 產業分類新增「顯示／隱藏」設定，並開放後台新增／刪除分類
--
-- 白話說明：四大產業分類原本是寫死在 0003 的固定資料，假設「永遠剛好4個」。
-- 現在後台要能真正新增、刪除、顯示/隱藏產業分類（不再是永遠固定4個），
-- 所以比照內容類型（content_types）的做法，加上一個 is_visible 欄位：
-- 關閉顯示的分類不會出現在前台，但資料本身還在、已經使用這個分類的作品
-- 也不會受影響。
-- ============================================================================

alter table categories add column if not exists is_visible boolean not null default true;


-- ============================================================================
-- 0012_platform_status.sql
-- 新增 Instagram／YouTube 各自獨立的「平台影片狀態」欄位
--
-- 白話說明：您要求影片管理表單裡，IG和YT各自要能標記「公開／典藏／非公開」，
-- 跟網址欄位本身分開管理（網址留空只代表沒有填網址，不等於您想標記的平台
-- 狀態，例如一支影片可能網址還在但您想標成「非公開」）。
-- 預設值 'public'（公開），對應匯入時既有資料的實際情況（8支作品原本都是
-- 公開展示中）。
-- ============================================================================

alter table works add column if not exists instagram_status text not null default 'public'
  check (instagram_status in ('public', 'archived', 'private'));
alter table works add column if not exists youtube_status text not null default 'public'
  check (youtube_status in ('public', 'archived', 'private'));

comment on column works.instagram_status is 'Instagram影片平台狀態：public=公開／archived=典藏／private=非公開';
comment on column works.youtube_status is 'YouTube影片平台狀態：public=公開／archived=典藏／private=非公開';


-- ============================================================================
-- 0013_profile_awards.sql
-- ABOUT ME／AWARDS 獲獎紀錄（PROJECT_PLAN.md 第26節）
--
-- 白話說明：跟 profile_cases／profile_experience 是同一套設計——掛在
-- site_profile 底下的「多筆、可排序、可新增刪除」清單，差別是多了
-- 「顯示／隱藏」開關（is_visible），讓您可以先建好一筆獎項但暫不對外公開。
--
-- 獲獎年份／獎項說明／相關連結都允許留空（selectable 可選填），程式不會
-- 幫沒有填寫的欄位捏造年份或說明文字。
--
-- 這份檔案同時補上 GRANT（見 0009_api_grants.sql 的說明：RLS 以外，
-- PostgREST 還需要資料表層級的 GRANT，否則會出現 permission denied），
-- 避免重蹈先前「程式碼已經支援新欄位，但資料庫權限沒有同步給」的
-- 「儲存失敗」問題。
-- ============================================================================

create table if not exists profile_awards (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references site_profile(id) on delete cascade,

  name text not null,              -- 獎項名稱，例如「短影音人氣獎 第一名」
  organizer text not null,         -- 主辦單位，例如「LEXUS」
  year int,                        -- 獲獎年份（選填，不填就不顯示年份）
  description text,                -- 獎項說明（選填）
  link_url text,                   -- 相關連結（選填，例如新聞報導或得獎名單頁面）

  sort_order int not null default 0,
  is_visible boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profile_awards_profile on profile_awards(profile_id, sort_order);

drop trigger if exists trg_profile_awards_updated_at on profile_awards;
create trigger trg_profile_awards_updated_at
  before update on profile_awards
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- RLS：訪客只看得到「顯示中」且掛在「已發佈」個人簡介底下的獎項；
-- 登入的管理者（草稿/隱藏中也看得到）可以新增/編輯/刪除/排序/切換顯示。
-- ----------------------------------------------------------------------------
alter table profile_awards enable row level security;

create policy "profile_awards_public_read" on profile_awards
  for select using (
    auth.role() = 'authenticated'
    or (
      is_visible = true
      and exists (select 1 from site_profile p where p.id = profile_awards.profile_id and p.status = 'published')
    )
  );

create policy "profile_awards_admin_write" on profile_awards
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- GRANT（見 0009_api_grants.sql 的說明——RLS 之外，PostgREST 還需要這一層）
-- ----------------------------------------------------------------------------
grant select on profile_awards to anon;
grant select, insert, update, delete on profile_awards to authenticated;
grant select, insert, update, delete on profile_awards to service_role;

-- ----------------------------------------------------------------------------
-- 目前唯一已知的獲獎紀錄：2025 LEXUS 短影音人氣獎第一名（您提供的資料，
-- 年份以外沒有其他可驗證細節，說明／連結先留空，不捏造內容）。
-- 用 where not exists 確保這份 migration 可以安全重複執行，不會每次都多插入一筆。
-- ----------------------------------------------------------------------------
insert into profile_awards (profile_id, name, organizer, year, sort_order, is_visible)
select '00000000-0000-0000-0000-000000000001', '短影音人氣獎 第一名', 'LEXUS', 2025, 0, true
where not exists (
  select 1 from profile_awards
  where profile_id = '00000000-0000-0000-0000-000000000001'
    and name = '短影音人氣獎 第一名'
    and organizer = 'LEXUS'
);

-- ============================================================================
-- 0014_courses.sql
-- ============================================================================

-- 課程狀態分三種（草稿／公開／隱藏），跟其他資料表常見的「草稿／已發布」
-- 兩種不同——隱藏是「曾經發布過、現在想暫時下架但保留資料」的狀態，前台
-- 只顯示 status = 'published' 的課程，draft 跟 hidden 對前台訪客而言是
-- 一樣看不到，差別只在後台列表方便您分辨「還沒做完」跟「做完了先關掉」。
--
-- 招生狀態（enrollment_status）課程、場次各自獨立一份，課程本身的這一份
-- 對應卡片上方「現正開課中／名額已滿」這種整體標示；場次的這一份是給個別
-- 場次單獨額滿、但同一門課其他場次還在招生時使用。
--
-- 套用順序：請在 0001～0013 都執行完之後，最後執行這份檔案。
-- ============================================================================

create table if not exists courses (
  id uuid primary key default gen_random_uuid(),

  name text not null,
  subtitle text,
  description text,
  cover_image_url text,
  price_label text,                    -- 自由文字，例如「NT$2,499」（選填，留空就不顯示費用）
  signup_url text not null default 'https://dohuidiary.pocketsite.app/',
  enrollment_status text not null default 'open' check (enrollment_status in ('open', 'full', 'closed')),

  sort_order int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published', 'hidden')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_courses_sort on courses(sort_order);

drop trigger if exists trg_courses_updated_at on courses;
create trigger trg_courses_updated_at
  before update on courses
  for each row execute function set_updated_at();

create table if not exists course_sessions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,

  session_date date not null,
  start_time time not null,
  end_time time not null,
  city text not null,
  venue_name text,                     -- 留空時前台顯示「場地待公布」，不捏造地點
  venue_address text,                  -- 選填：地址或交通資訊（例如「靠近行天宮站」），不是強制的完整門牌地址
  enrollment_status text not null default 'open' check (enrollment_status in ('open', 'full', 'closed')),
  is_public boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_course_sessions_course on course_sessions(course_id, session_date);

drop trigger if exists trg_course_sessions_updated_at on course_sessions;
create trigger trg_course_sessions_updated_at
  before update on course_sessions
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- 授權管理者判斷：登入帳號的 Email 必須是您本人後台登入用的帳號，不是只判斷
-- 「有沒有登入」。這個網站後台沒有公開註冊功能，理論上不會有第二個已登入
-- 帳號；這裡額外加上 Email 白名單檢查，是多一層保險。
-- ----------------------------------------------------------------------------
create or replace function is_authorized_admin()
returns boolean
language sql
stable
as $$
  select auth.role() = 'authenticated'
    and (auth.jwt() ->> 'email') = 'chialing@pluszeroplanet.tw';
$$;

grant execute on function is_authorized_admin() to anon, authenticated;

-- ----------------------------------------------------------------------------
-- RLS：訪客只看得到「已發布」課程，以及掛在已發布課程底下「公開」的場次；
-- 授權管理者（草稿/隱藏/非公開場次也看得到）可以新增/編輯/刪除/排序/切換狀態。
-- 「已過期場次」不在這裡用資料庫時間判斷隱藏——前台用瀏覽器當下的台灣時間
-- 判斷並篩選，資料庫本身不內建時區轉換，避免 UTC／台灣時間早晚8小時的
-- 誤差造成場次提早或延後一天消失。
-- ----------------------------------------------------------------------------
alter table courses enable row level security;
alter table course_sessions enable row level security;

drop policy if exists "courses_public_read" on courses;
create policy "courses_public_read" on courses
  for select using (is_authorized_admin() or status = 'published');

drop policy if exists "courses_admin_write" on courses;
create policy "courses_admin_write" on courses
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "course_sessions_public_read" on course_sessions;
create policy "course_sessions_public_read" on course_sessions
  for select using (
    is_authorized_admin()
    or (
      is_public = true
      and exists (select 1 from courses c where c.id = course_sessions.course_id and c.status = 'published')
    )
  );

drop policy if exists "course_sessions_admin_write" on course_sessions;
create policy "course_sessions_admin_write" on course_sessions
  for all using (is_authorized_admin()) with check (is_authorized_admin());

-- ----------------------------------------------------------------------------
-- GRANT（見 0009_api_grants.sql 的說明——RLS 之外，PostgREST 還需要這一層）
-- ----------------------------------------------------------------------------
grant select on courses to anon;
grant select, insert, update, delete on courses to authenticated;
grant select, insert, update, delete on courses to service_role;

grant select on course_sessions to anon;
grant select, insert, update, delete on course_sessions to authenticated;
grant select, insert, update, delete on course_sessions to service_role;

-- ----------------------------------------------------------------------------
-- site_settings 新增「企業內訓／合作洽詢」區塊設定（沿用既有單列設定表，
-- 不另外建表）；Email 只用來產生 mailto 連結，不會顯示在前台頁面文字裡。
-- ----------------------------------------------------------------------------
alter table site_settings add column if not exists corporate_section_enabled boolean not null default true;
alter table site_settings add column if not exists corporate_service_name text;
alter table site_settings add column if not exists corporate_contact_email text;
alter table site_settings add column if not exists corporate_button_text text;

update site_settings set
  corporate_service_name = coalesce(corporate_service_name, '企業內訓・團體工作坊・講座邀約'),
  corporate_contact_email = coalesce(corporate_contact_email, 'chialing@pluszeroplanet.tw'),
  corporate_button_text = coalesce(corporate_button_text, '合作洽詢 →')
where id = '00000000-0000-0000-0000-000000000002';

-- ----------------------------------------------------------------------------
-- 種子資料：目前真實開課中的課程與場次（已於 2026-12-17 跟
-- https://dohuidiary.pocketsite.app/ 課程網站逐筆核對日期／時間／場地／
-- 招生狀態，確認無誤後才匯入；場地只記錄課程網站上公開的「大致位置」
-- 說明文字，沒有捏造完整門牌地址）。用 where not exists 確保這份
-- migration 可以安全重複執行。
-- ----------------------------------------------------------------------------
insert into courses (name, subtitle, description, price_label, signup_url, enrollment_status, sort_order, status)
select
  '手機剪輯實體課',
  '4 小時，從 0 開始完成你的第一支短影音',
  '完全不會剪片、想學習手機剪輯、想透過短影音參與社會議題，或希望自己製作短影音的人都適合參加。',
  'NT$2,499',
  'https://dohuidiary.pocketsite.app/',
  'open',
  0,
  'published'
where not exists (select 1 from courses where name = '手機剪輯實體課');

insert into course_sessions (course_id, session_date, start_time, end_time, city, venue_name, enrollment_status, is_public)
select c.id, s.session_date, s.start_time, s.end_time, s.city, s.venue_name, 'open', true
from courses c
cross join (
  values
    ('2027-02-13'::date, '13:00'::time, '17:00'::time, '台北', '行天宮站附近'),
    ('2027-02-21'::date, '13:00'::time, '17:00'::time, '台北', '行天宮站附近'),
    ('2027-02-28'::date, '13:00'::time, '17:00'::time, '高雄', '駁二')
) as s(session_date, start_time, end_time, city, venue_name)
where c.name = '手機剪輯實體課'
  and not exists (
    select 1 from course_sessions existing
    where existing.course_id = c.id and existing.session_date = s.session_date and existing.city = s.city
  );

-- ============================================================================
-- 0015_profile_services.sql
-- ============================================================================

--    這個項目的文字由後台管理，方便之後年份更新時不需要改程式碼或重新部署。
--
-- 套用順序：請在 0001～0014 都執行完之後，最後執行這份檔案。
-- ============================================================================

create table if not exists profile_services (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references site_profile(id) on delete cascade,
  label text not null,
  href text not null,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profile_services_profile on profile_services(profile_id, sort_order);

drop trigger if exists trg_profile_services_updated_at on profile_services;
create trigger trg_profile_services_updated_at
  before update on profile_services
  for each row execute function set_updated_at();

alter table profile_services enable row level security;

-- is_authorized_admin() 由前面的 0014_courses.sql 區塊建立，這裡沿用同一個函式。
drop policy if exists "profile_services_public_read" on profile_services;
create policy "profile_services_public_read" on profile_services
  for select using (
    is_authorized_admin()
    or (
      is_visible = true
      and exists (select 1 from site_profile p where p.id = profile_services.profile_id and p.status = 'published')
    )
  );

drop policy if exists "profile_services_admin_write" on profile_services;
create policy "profile_services_admin_write" on profile_services
  for all using (is_authorized_admin()) with check (is_authorized_admin());

grant select on profile_services to anon;
grant select, insert, update, delete on profile_services to authenticated;
grant select, insert, update, delete on profile_services to service_role;

-- ----------------------------------------------------------------------------
-- 種子資料：目前首頁主視覺下方真實使用的六個服務項目（原樣搬過來，連結不變）。
-- ----------------------------------------------------------------------------
insert into profile_services (profile_id, label, href, sort_order, is_visible)
select '00000000-0000-0000-0000-000000000001', v.label, v.href, v.sort_order, true
from (
  values
    ('短影音企劃製作', '/works/content/creative_concepts', 0),
    ('品牌內容行銷', '/works/brand_commercial', 1),
    ('商業廣告素材', '/works/content/commercial_ads', 2),
    ('人物日常紀實', '/works/content/lifestyle', 3),
    ('公共議題溝通', '/works/public_affairs', 4),
    ('企業講座與課程', 'https://dohuidiary.pocketsite.app/', 5)
) as v(label, href, sort_order)
where not exists (
  select 1 from profile_services
  where profile_id = '00000000-0000-0000-0000-000000000001' and label = v.label
);

-- ----------------------------------------------------------------------------
-- 職稱文字更新（首頁主視覺下方與 ABOUT ME 共用同一個欄位）。
-- ----------------------------------------------------------------------------
update site_profile
set title_primary = '短影音編導｜創意企劃｜內容策略｜後製剪輯'
where id = '00000000-0000-0000-0000-000000000001';

-- ----------------------------------------------------------------------------
-- 導覽列「課程與講座」項目文字，由後台管理（方便未來更新年份，不需要改程式碼）。
-- ----------------------------------------------------------------------------
alter table site_settings add column if not exists nav_courses_label text not null default '2027 課程與講座';

-- ============================================================================
-- 0016_unify_admin_auth.sql（全站管理權限統一收緊，見 PROJECT_PLAN.md 第30節）
-- 把前面各區塊「admin_write」政策與草稿/隱藏內容判斷用的
-- auth.role() = 'authenticated'，統一換成比對固定管理者 User UID 的
-- is_authorized_admin()。一般訪客能讀到的公開資料條件完全不變。
-- ============================================================================

create table if not exists _migration_policy_backups (
  id bigserial primary key,
  migration text not null,
  captured_at timestamptz not null default now(),
  schemaname text,
  tablename text,
  policyname text,
  cmd text,
  qual text,
  with_check text
);

insert into _migration_policy_backups (migration, schemaname, tablename, policyname, cmd, qual, with_check)
select '0016_unify_admin_auth', schemaname, tablename, policyname, cmd,
       qual::text, with_check::text
from pg_policies
where (schemaname = 'public' and tablename in (
  'categories', 'tags', 'project_series', 'series_images', 'works',
  'work_tags', 'work_outcomes', 'work_metrics_history', 'site_profile',
  'profile_cases', 'profile_experience', 'profile_awards', 'site_settings',
  'content_types', 'clients'
))
or (schemaname = 'storage' and tablename = 'objects' and policyname like 'media_%');

create or replace function is_authorized_admin()
returns boolean
language sql
stable
as $$
  select auth.uid() = '42369136-8322-4df1-8714-b87c45f008de'::uuid;
$$;

grant execute on function is_authorized_admin() to anon, authenticated;

drop policy if exists "categories_admin_write" on categories;
create policy "categories_admin_write" on categories
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "tags_admin_write" on tags;
create policy "tags_admin_write" on tags
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "series_public_read_published" on project_series;
create policy "series_public_read_published" on project_series
  for select using (status = 'published' or is_authorized_admin());

drop policy if exists "series_admin_write" on project_series;
create policy "series_admin_write" on project_series
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "series_images_public_read" on series_images;
create policy "series_images_public_read" on series_images
  for select using (
    is_authorized_admin()
    or exists (
      select 1 from project_series ps
      where ps.id = series_images.series_id and ps.status = 'published'
    )
  );

drop policy if exists "series_images_admin_write" on series_images;
create policy "series_images_admin_write" on series_images
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "works_public_read_published" on works;
create policy "works_public_read_published" on works
  for select using (status = 'published' or is_authorized_admin());

drop policy if exists "works_admin_write" on works;
create policy "works_admin_write" on works
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "work_tags_public_read" on work_tags;
create policy "work_tags_public_read" on work_tags
  for select using (
    is_authorized_admin()
    or exists (select 1 from works w where w.id = work_tags.work_id and w.status = 'published')
  );

drop policy if exists "work_tags_admin_write" on work_tags;
create policy "work_tags_admin_write" on work_tags
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "work_outcomes_public_read" on work_outcomes;
create policy "work_outcomes_public_read" on work_outcomes
  for select using (
    is_authorized_admin()
    or exists (select 1 from works w where w.id = work_outcomes.work_id and w.status = 'published')
  );

drop policy if exists "work_outcomes_admin_write" on work_outcomes;
create policy "work_outcomes_admin_write" on work_outcomes
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "metrics_history_admin_only" on work_metrics_history;
create policy "metrics_history_admin_only" on work_metrics_history
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "site_profile_public_read_published" on site_profile;
create policy "site_profile_public_read_published" on site_profile
  for select using (status = 'published' or is_authorized_admin());

drop policy if exists "site_profile_admin_write" on site_profile;
create policy "site_profile_admin_write" on site_profile
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "profile_cases_public_read" on profile_cases;
create policy "profile_cases_public_read" on profile_cases
  for select using (
    is_authorized_admin()
    or exists (select 1 from site_profile p where p.id = profile_cases.profile_id and p.status = 'published')
  );

drop policy if exists "profile_cases_admin_write" on profile_cases;
create policy "profile_cases_admin_write" on profile_cases
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "profile_experience_public_read" on profile_experience;
create policy "profile_experience_public_read" on profile_experience
  for select using (
    is_authorized_admin()
    or exists (select 1 from site_profile p where p.id = profile_experience.profile_id and p.status = 'published')
  );

drop policy if exists "profile_experience_admin_write" on profile_experience;
create policy "profile_experience_admin_write" on profile_experience
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "profile_awards_public_read" on profile_awards;
create policy "profile_awards_public_read" on profile_awards
  for select using (
    is_authorized_admin()
    or (
      is_visible = true
      and exists (select 1 from site_profile p where p.id = profile_awards.profile_id and p.status = 'published')
    )
  );

drop policy if exists "profile_awards_admin_write" on profile_awards;
create policy "profile_awards_admin_write" on profile_awards
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "site_settings_public_read_published" on site_settings;
create policy "site_settings_public_read_published" on site_settings
  for select using (status = 'published' or is_authorized_admin());

drop policy if exists "site_settings_admin_write" on site_settings;
create policy "site_settings_admin_write" on site_settings
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "content_types_public_read" on content_types;
create policy "content_types_public_read" on content_types
  for select using (is_visible or is_authorized_admin());

drop policy if exists "content_types_admin_write" on content_types;
create policy "content_types_admin_write" on content_types
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "clients_admin_write" on clients;
create policy "clients_admin_write" on clients
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert" on storage.objects
  for insert with check (bucket_id = 'media' and is_authorized_admin());

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update" on storage.objects
  for update using (bucket_id = 'media' and is_authorized_admin())
  with check (bucket_id = 'media' and is_authorized_admin());

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete" on storage.objects
  for delete using (bucket_id = 'media' and is_authorized_admin());
