-- ============================================================================
-- 0016_unify_admin_auth.sql
-- 全站 Supabase／Storage 管理權限統一收緊（PROJECT_PLAN.md 第30節）
--
-- 白話說明：0001～0015 的 RLS（資料庫門禁）規則，判斷「是不是管理者」的方式
-- 是「auth.role() = 'authenticated'」——也就是「只要有登入，就當作是管理者」。
-- 這在只有您一組帳號、後台又沒有公開註冊的情況下是安全的，但不是最嚴謹的做法。
--
-- 這份 migration 把判斷依據換成您在 Supabase 後台 Authentication → Users
-- 看到的、您本人帳號固定不變的 User UID（42369136-8322-4df1-8714-b87c45f008de，
-- 對應登入帳號 chialing@pluszeroplanet.tw），不再只靠「有沒有登入」。
-- 這樣即使未來不小心／被動建立了第二個帳號並登入，只要 UID 不是您本人，
-- 一樣會被資料庫擋下來，不能新增/編輯/刪除任何資料。
--
-- 具體做法：
--   1. 更新共用的 is_authorized_admin() 函式，改成比對 auth.uid()。
--      courses／course_sessions／profile_services 這三張表（0014／0015）
--      本來就是呼叫這個函式判斷權限，不需要另外改這三張表的政策——
--      函式本身一改，所有呼叫它的地方會立刻套用新規則。
--   2. 其餘 15 張既有資料表＋ Storage media 儲存桶，把所有「admin_write」
--      政策，以及草稿/隱藏內容判斷用的 auth.role() = 'authenticated'，
--      全部換成 is_authorized_admin()。
--   3. 一般訪客能讀到的「公開資料」條件（status = 'published'、
--      is_visible = true、bucket_id = 'media' 等）完全不變動，
--      不影響訪客瀏覽作品、課程、圖片的功能。
--
-- 安全重複執行：每個 `create policy` 前面都先 `drop policy if exists`，
-- `create or replace function` 本身就可以安全重複執行。
--
-- 執行前備份：下面先把目前所有受影響的政策定義，存進 _migration_policy_backups
-- 這張新表，再動手 drop／recreate——之後想查「改之前原本長怎樣」，
-- 直接查這張表即可。如果需要「整個撤銷這份 migration」，請改用同資料夾的
-- 0016_unify_admin_auth_rollback.sql（會把這15張表＋Storage的政策，
-- 精確還原成跟 0001～0015 完全一樣的寫法），不是靠這張備份表自動回復。
--
-- Transaction 保護：整份檔案包在 begin/commit 裡，中途如果任何一行出錯，
-- 前面已經執行的變更會一起回滾，不會留下「改了一半」的狀態。
--
-- 套用順序：請在 0001～0015 都執行完之後，最後執行這份檔案。
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 0. 備份：執行變更前，先把目前（0001～0015 狀態）所有受影響政策的定義存檔
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 1. 共用管理者判斷函式：改成比對固定的管理者 User UID
-- ----------------------------------------------------------------------------
create or replace function is_authorized_admin()
returns boolean
language sql
stable
as $$
  select auth.uid() = '42369136-8322-4df1-8714-b87c45f008de'::uuid;
$$;

grant execute on function is_authorized_admin() to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. categories／tags：寫入權限收緊（公開讀取條件不變）
-- ----------------------------------------------------------------------------
drop policy if exists "categories_admin_write" on categories;
create policy "categories_admin_write" on categories
  for all using (is_authorized_admin()) with check (is_authorized_admin());

drop policy if exists "tags_admin_write" on tags;
create policy "tags_admin_write" on tags
  for all using (is_authorized_admin()) with check (is_authorized_admin());

-- ----------------------------------------------------------------------------
-- 3. project_series／series_images
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 4. works／work_tags／work_outcomes
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 5. work_metrics_history：本來就「只有管理者看得到/寫得到」，沒有公開讀取政策
-- ----------------------------------------------------------------------------
drop policy if exists "metrics_history_admin_only" on work_metrics_history;
create policy "metrics_history_admin_only" on work_metrics_history
  for all using (is_authorized_admin()) with check (is_authorized_admin());

-- ----------------------------------------------------------------------------
-- 6. site_profile／profile_cases／profile_experience／profile_awards
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 7. site_settings／content_types
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 8. clients：業主名稱/Logo本來就全公開（using(true)），只收緊寫入權限
-- ----------------------------------------------------------------------------
drop policy if exists "clients_admin_write" on clients;
create policy "clients_admin_write" on clients
  for all using (is_authorized_admin()) with check (is_authorized_admin());

-- ----------------------------------------------------------------------------
-- 9. Storage（media 儲存桶）：公開讀取不變，只收緊上傳／更新／刪除權限
-- ----------------------------------------------------------------------------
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

commit;

-- ============================================================================
-- 套用後請這樣驗證（任一項不符都代表沒套用成功，不要略過）：
--
-- 1. 開無痕視窗（不登入）開啟正式網站，確認作品集/課程/ABOUT ME/圖片都
--    正常顯示——確認「一般訪客讀取」沒有被誤擋。
-- 2. 後台登入您本人帳號，確認可以正常新增/編輯/刪除作品、課程、個人品牌等
--    （見 PROJECT_PLAN.md 第30節的完整後台功能測試清單）。
-- 3. 在 SQL Editor 執行以下查詢，應該回傳 true：
--      select is_authorized_admin();
--    （這段要用您登入後台的 session 執行才有意義；在 SQL Editor 裡执行是用
--    postgres 角色，不是真正的 auth.uid()，這一步主要是確認函式本身能
--    正常執行、沒有語法錯誤，不是驗證權限本身。）
-- ============================================================================
