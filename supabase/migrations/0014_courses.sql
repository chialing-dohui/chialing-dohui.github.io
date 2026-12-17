-- ============================================================================
-- 0014_courses.sql
-- COURSES & WORKSHOPS（課程與講座）資料結構（PROJECT_PLAN.md 第27節）
--
-- 白話說明：新增兩張表——courses（課程本身）、course_sessions（每門課程底下
-- 可以有多個開課場次，不需要為每個城市重複建立一門「同樣的課程」）。
-- 課程封面照片沿用既有的 media Storage 空間（0004_storage_setup.sql 已經
-- 設定好公開讀取／僅登入管理者可寫入，課程照片不需要另外建立新的 bucket
-- 或新的 Storage 政策）。
--
-- 另外在既有的 site_settings 單列設定表（0006_site_settings.sql）加四個
-- 欄位，放「企業內訓／合作洽詢」區塊的顯示開關與文案，不需要為這幾個欄位
-- 另外建一張表。
--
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
-- 授權管理者判斷：不是只看「有沒有登入」（auth.role() = 'authenticated'），而是
-- 登入帳號的 Email 必須是您本人後台登入用的帳號，才算「授權管理者」。這個網站
-- 後台沒有公開註冊功能（帳號只能由您自己在 Supabase 後台手動建立，見
-- supabase/README.md 步驟四），理論上不會有第二個「已登入但不是您」的帳號；
-- 這裡額外加上 Email 白名單檢查，是多一層保險，不是因為現有機制有漏洞。
-- `create or replace function` 本身就是安全可重複執行的寫法。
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
--
-- `create policy` 本身不支援 `if not exists`，所以每個政策先 `drop policy
-- if exists` 再重新建立，確保這份 migration 可以安全重複執行、不會因為部分
-- 已經執行過而報錯。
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
