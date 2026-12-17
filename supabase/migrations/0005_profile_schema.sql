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
