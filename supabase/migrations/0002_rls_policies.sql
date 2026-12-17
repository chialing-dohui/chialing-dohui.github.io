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
