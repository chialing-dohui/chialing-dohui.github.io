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
