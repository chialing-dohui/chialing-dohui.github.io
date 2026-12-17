-- ============================================================================
-- 0009_api_grants.sql
-- API（PostgREST）資料表存取授權
--
-- 白話說明：0002／0005～0008 的 RLS 規則只決定「哪些『列』可以被看到/修改」，
-- 但 PostgREST（Supabase 對外的 REST API）在檢查 RLS 之前，會先檢查
-- PostgreSQL 資料庫本身有沒有「GRANT」這一層最基本的資料表存取權限給
-- anon（訪客）／authenticated（登入的管理者）這兩個角色。
--
-- 如果這一層 GRANT 沒有設定，即使 RLS 規則完全正確，API 仍然會回報
-- 「permission denied for table ...」，資料表形同無法存取。
--
-- 一般 Supabase 專案建立時會自動設定好這層權限；這份檔案是為了避免遇到
-- 專案初始化時這層權限沒有自動套用的情況（實際遇過，不只 anon／authenticated，
-- 連 service_role 這個「後台匯入腳本用、略過RLS」的角色也同樣遇到
-- permission denied，一併在這份檔案修正），把 14 張資料表明確地、逐一地
-- 授權，確保跟 0002／0005～0008 的 RLS 設計完全對應：
--   - 訪客（anon）：只給「讀取」權限的表才給 SELECT；
--     work_metrics_history 本來就是「只有登入才能看」，anon 不給任何權限。
--   - 登入的管理者（authenticated）：全部14張表都給 SELECT/INSERT/UPDATE/DELETE，
--     實際上能不能動到某一筆資料，仍然由 RLS 規則把關，這裡只是先打開
--     「資料表層級」的門，不是放寬安全性。
--   - service_role（匯入腳本／Supabase後台專用，本來就設計成略過RLS）：
--     全部14張表給完整存取，這是 Supabase 官方預設就會給 service_role 的權限，
--     不是這份檔案額外放寬的範圍；一般正常建立的 Supabase 專案不需要手動
--     授權這一段，這裡列出純粹是因為這個專案初始化時沒有自動套用。
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- 訪客（anon）：只需要讀取——對應 0002／0005～0008 每張表的 public_read 類型政策
grant select on
  categories,
  tags,
  project_series,
  works,
  work_tags,
  work_outcomes,
  series_images,
  site_profile,
  profile_cases,
  profile_experience,
  site_settings,
  content_types,
  clients
to anon;

-- 登入的管理者（authenticated）：14張表全部給完整存取，實際範圍仍由 RLS 把關
grant select, insert, update, delete on
  categories,
  tags,
  project_series,
  works,
  work_tags,
  work_outcomes,
  series_images,
  work_metrics_history,
  site_profile,
  profile_cases,
  profile_experience,
  site_settings,
  content_types,
  clients
to authenticated;

-- service_role（匯入腳本／Supabase後台專用）：14張表全部給完整存取，本來就
-- 設計成略過RLS，這是 Supabase 官方預設會給的權限，這裡只是補上這個專案
-- 初始化時沒有自動套用的部分
grant select, insert, update, delete on
  categories,
  tags,
  project_series,
  works,
  work_tags,
  work_outcomes,
  series_images,
  work_metrics_history,
  site_profile,
  profile_cases,
  profile_experience,
  site_settings,
  content_types,
  clients
to service_role;

-- 這份專案所有資料表的主鍵都是 uuid（gen_random_uuid()），沒有使用自動遞增的
-- serial/sequence 欄位，所以不需要額外 grant 任何 sequence 權限。
