-- ============================================================================
-- 0015_profile_services.sql
--
-- 1) 首頁主視覺下方的六個「服務項目」膠囊標籤，原本寫死在 home-content.tsx
--    裡，改成跟 profile_cases／profile_awards 一樣由後台「個人品牌管理」
--    管理（新增、編輯、刪除、排序、顯示／隱藏），存進新的 profile_services
--    資料表。首頁主視覺下方同時也改成直接讀取 site_profile.title_primary，
--    不再跟 ABOUT ME 的職稱文字各自維護一份，兩處往後只要在後台改一次，
--    首頁跟 ABOUT ME 會同步更新。
--
-- 2) site_profile.title_primary 文字更新為「短影音編導｜創意企劃｜內容策略｜
--    後製剪輯」（您提供的最新版本）。
--
-- 3) site_settings 新增 nav_courses_label 欄位：導覽列「2027 課程與講座」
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

-- is_authorized_admin() 由 0014_courses.sql 建立（檢查登入帳號 Email 是否為您本人
-- 的後台帳號，不是只判斷「有沒有登入」），這裡直接沿用同一個函式。
-- `create policy` 不支援 `if not exists`，所以先 drop 再 create 確保可安全重複執行。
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
