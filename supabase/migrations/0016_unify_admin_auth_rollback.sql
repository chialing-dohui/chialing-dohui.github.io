-- ============================================================================
-- 0016_unify_admin_auth_rollback.sql
-- 「全站管理權限統一收緊」(0016_unify_admin_auth.sql) 的回復腳本
--
-- 注意：這份檔案不是正常 migration 流程的一部分，不會被 full_init.sql
-- 引用，請不要在一般情況下執行。只有在套用 0016 之後發現問題（例如後台
-- 無法再寫入資料），需要「整個撤銷」0016 的變更、回到 0001～0015 原本的
-- auth.role() = 'authenticated' 判斷方式時，才手動執行這份檔案。
--
-- 執行這份檔案後，is_authorized_admin() 這個函式仍然存在（供
-- courses／course_sessions／profile_services 使用），但改回「只要有登入
-- 就算管理者」的寬鬆版本，等於回到 0014 套用後、0016 套用前的狀態。
-- ============================================================================

begin;

create or replace function is_authorized_admin()
returns boolean
language sql
stable
as $$
  select auth.role() = 'authenticated';
$$;

drop policy if exists "categories_admin_write" on categories;
create policy "categories_admin_write" on categories
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "tags_admin_write" on tags;
create policy "tags_admin_write" on tags
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "series_public_read_published" on project_series;
create policy "series_public_read_published" on project_series
  for select using (status = 'published' or auth.role() = 'authenticated');

drop policy if exists "series_admin_write" on project_series;
create policy "series_admin_write" on project_series
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "series_images_public_read" on series_images;
create policy "series_images_public_read" on series_images
  for select using (
    auth.role() = 'authenticated'
    or exists (
      select 1 from project_series ps
      where ps.id = series_images.series_id and ps.status = 'published'
    )
  );

drop policy if exists "series_images_admin_write" on series_images;
create policy "series_images_admin_write" on series_images
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "works_public_read_published" on works;
create policy "works_public_read_published" on works
  for select using (status = 'published' or auth.role() = 'authenticated');

drop policy if exists "works_admin_write" on works;
create policy "works_admin_write" on works
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "work_tags_public_read" on work_tags;
create policy "work_tags_public_read" on work_tags
  for select using (
    auth.role() = 'authenticated'
    or exists (select 1 from works w where w.id = work_tags.work_id and w.status = 'published')
  );

drop policy if exists "work_tags_admin_write" on work_tags;
create policy "work_tags_admin_write" on work_tags
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "work_outcomes_public_read" on work_outcomes;
create policy "work_outcomes_public_read" on work_outcomes
  for select using (
    auth.role() = 'authenticated'
    or exists (select 1 from works w where w.id = work_outcomes.work_id and w.status = 'published')
  );

drop policy if exists "work_outcomes_admin_write" on work_outcomes;
create policy "work_outcomes_admin_write" on work_outcomes
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "metrics_history_admin_only" on work_metrics_history;
create policy "metrics_history_admin_only" on work_metrics_history
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "site_profile_public_read_published" on site_profile;
create policy "site_profile_public_read_published" on site_profile
  for select using (status = 'published' or auth.role() = 'authenticated');

drop policy if exists "site_profile_admin_write" on site_profile;
create policy "site_profile_admin_write" on site_profile
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "profile_cases_public_read" on profile_cases;
create policy "profile_cases_public_read" on profile_cases
  for select using (
    auth.role() = 'authenticated'
    or exists (select 1 from site_profile p where p.id = profile_cases.profile_id and p.status = 'published')
  );

drop policy if exists "profile_cases_admin_write" on profile_cases;
create policy "profile_cases_admin_write" on profile_cases
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "profile_experience_public_read" on profile_experience;
create policy "profile_experience_public_read" on profile_experience
  for select using (
    auth.role() = 'authenticated'
    or exists (select 1 from site_profile p where p.id = profile_experience.profile_id and p.status = 'published')
  );

drop policy if exists "profile_experience_admin_write" on profile_experience;
create policy "profile_experience_admin_write" on profile_experience
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "profile_awards_public_read" on profile_awards;
create policy "profile_awards_public_read" on profile_awards
  for select using (
    auth.role() = 'authenticated'
    or (
      is_visible = true
      and exists (select 1 from site_profile p where p.id = profile_awards.profile_id and p.status = 'published')
    )
  );

drop policy if exists "profile_awards_admin_write" on profile_awards;
create policy "profile_awards_admin_write" on profile_awards
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "site_settings_public_read_published" on site_settings;
create policy "site_settings_public_read_published" on site_settings
  for select using (status = 'published' or auth.role() = 'authenticated');

drop policy if exists "site_settings_admin_write" on site_settings;
create policy "site_settings_admin_write" on site_settings
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "content_types_public_read" on content_types;
create policy "content_types_public_read" on content_types
  for select using (is_visible or auth.role() = 'authenticated');

drop policy if exists "content_types_admin_write" on content_types;
create policy "content_types_admin_write" on content_types
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "clients_admin_write" on clients;
create policy "clients_admin_write" on clients
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert" on storage.objects
  for insert with check (bucket_id = 'media' and auth.role() = 'authenticated');

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update" on storage.objects
  for update using (bucket_id = 'media' and auth.role() = 'authenticated')
  with check (bucket_id = 'media' and auth.role() = 'authenticated');

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete" on storage.objects
  for delete using (bucket_id = 'media' and auth.role() = 'authenticated');

commit;
