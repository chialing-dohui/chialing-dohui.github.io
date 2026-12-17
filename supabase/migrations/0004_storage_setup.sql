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
