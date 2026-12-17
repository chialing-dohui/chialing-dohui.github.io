-- ============================================================================
-- 0012_platform_status.sql
-- 新增 Instagram／YouTube 各自獨立的「平台影片狀態」欄位
--
-- 白話說明：您要求影片管理表單裡，IG和YT各自要能標記「公開／典藏／非公開」，
-- 跟網址欄位本身分開管理（網址留空只代表沒有填網址，不等於您想標記的平台
-- 狀態，例如一支影片可能網址還在但您想標成「非公開」）。
-- 預設值 'public'（公開），對應匯入時既有資料的實際情況（8支作品原本都是
-- 公開展示中）。
-- ============================================================================

alter table works add column if not exists instagram_status text not null default 'public'
  check (instagram_status in ('public', 'archived', 'private'));
alter table works add column if not exists youtube_status text not null default 'public'
  check (youtube_status in ('public', 'archived', 'private'));

comment on column works.instagram_status is 'Instagram影片平台狀態：public=公開／archived=典藏／private=非公開';
comment on column works.youtube_status is 'YouTube影片平台狀態：public=公開／archived=典藏／private=非公開';
