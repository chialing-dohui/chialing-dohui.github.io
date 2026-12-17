-- ============================================================================
-- fix_corrupted_taxonomy_data.sql
--
-- 在確認 phase4_schema_additions.sql 已經執行後，我重新檢查資料庫時發現
-- 四大產業分類與七大內容類型的「資料內容」被改成跟先前確認過的版本不一樣
-- （簡稱/全名欄位對調、改成英文、其中一個內容類型「品牌／產品開箱」整列
-- 不見了、換成一列不存在的「品牌日常」，連帶讓《開箱 CHARGESPOT》這支作品
-- 的內容類型被清空）。
--
-- 這不是我這幾輪做的任何修改造成的——我的 `phase4_schema_additions.sql`
-- 只有「新增欄位」，完全沒有改過這幾張表的文字內容或新增/刪除過哪一列。
-- 我無法確定這個改動從何而來，想請您一併確認：
--   這段時間您（或任何協助過的工具/腳本）是否曾經在 Supabase SQL Editor
--   執行過其他 SQL？如果有印象，麻煩告訴我是哪一份，我才能一起排查，
--   避免之後重複發生。
--
-- 這份檔案把資料改回先前確認、且目前程式碼（web/src/lib/works-data.ts的
-- CONTENT_TYPE_SEED／CATEGORY_SEED，跟前台本機備援資料一致）所依據的正確
-- 版本，並把《開箱 CHARGESPOT》這支作品的內容類型接回正確的「品牌／產品
-- 開箱」。不會刪除任何作品、不會更動 GRANT／RLS 權限。
-- ============================================================================

-- 1. 四大產業分類：改回中文簡稱／全名（目前被改成英文且順序對調）
update categories set display_name_short = '影視娛樂',  display_name_full = '節目／影視推廣' where key = 'film_media';
update categories set display_name_short = '品牌商業',  display_name_full = '品牌／商業合作' where key = 'brand_commercial';
update categories set display_name_short = '個人生活',  display_name_full = '個人／生活風格' where key = 'personal_life';
update categories set display_name_short = '公共議題',  display_name_full = '政策／公共議題' where key = 'public_affairs';

-- 2. 內容類型「商業廣告／導購」名稱改回原本版本
update content_types set name_zh = '商業廣告／導購', name_en = 'Commercial Ads' where key = 'commercial_ads';

-- 3. 找到目前被誤改成「brand／品牌日常」的那一列，改回正確的
--    「brand_product／品牌／產品開箱」，並記下它的 id 供下一步使用
do $$
declare
  target_id uuid;
begin
  select id into target_id from content_types where key = 'brand';
  if target_id is not null then
    update content_types
      set key = 'brand_product', name_zh = '品牌／產品開箱', name_en = 'Brand & Product',
          icon = '◆', sort_order = 3
      where id = target_id;

    -- 4. 把因為原本那一列被改掉、被系統自動清空內容類型的《開箱 CHARGESPOT》作品接回來
    update works set primary_content_type_id = target_id
      where title = '開箱 CHARGESPOT 香港辦公室！坐擁絕美海景！';
  end if;
end $$;

-- 5. 檢查結果：應該看到4個分類都是中文簡稱、7個內容類型（含「品牌／產品開箱」）、
--    《開箱 CHARGESPOT》這支作品的 primary_content_type_id 不是空的
select key, display_name_short, display_name_full, sort_order from categories order by sort_order;
select key, name_zh, name_en, sort_order, icon from content_types order by sort_order;
select title, primary_content_type_id, category_id from works where title like '%CHARGESPOT%';
