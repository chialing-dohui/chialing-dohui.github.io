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
