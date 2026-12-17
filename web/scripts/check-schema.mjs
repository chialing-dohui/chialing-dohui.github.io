#!/usr/bin/env node
/**
 * 資料庫結構版本檢查腳本。
 *
 * 目的：避免「程式碼已經新增某個欄位/資料表的功能，但正式 Supabase 資料庫
 * 還沒有真的執行對應的 migration」這種情況被誤判成「功能完成」——這正是
 * Phase 4 作品管理表單一開始出現「儲存失敗」的根本原因。
 *
 * 做法：針對目前程式碼（src/types/database.ts）實際會用到的每一張表／每一個
 * 欄位，各自送一個「只選這些欄位、limit 1」的輕量查詢；如果欄位不存在，
 * PostgREST 會回傳 42703 錯誤，藉此知道哪些欄位還沒有真的建立在資料庫裡。
 *
 * 使用方式（跟 import-works.mjs 一樣，需要先設定好 web/.env.local）：
 *   cd web
 *   env $(cat .env.local | grep -v '^#' | xargs) node scripts/check-schema.mjs
 *
 * 規則：在對任何依賴新欄位/新資料表的功能回報「已完成」之前，必須先跑這支
 * 腳本確認全部通過，才能繼續部署；否則一律要先提醒使用者執行對應的
 * migration，並在確認過後才算完成。
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !ANON_KEY) {
  console.error("❌ 尚未設定 NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY（見 web/.env.local）。");
  process.exit(1);
}

// 每張表要檢查的欄位清單，對應 src/types/database.ts 目前的介面定義。
// 新增 migration 新增欄位/資料表時，請同步把欄位加進這裡。
const TABLE_COLUMNS = {
  categories: ["id", "key", "display_name_short", "display_name_full", "sort_order", "is_visible", "created_at"],
  tags: ["id", "name", "created_at"],
  project_series: ["id", "series_name", "description", "cover_image_url", "status", "display_order"],
  works: [
    "id", "title", "category_id", "primary_content_type_id", "summary",
    "instagram_url", "instagram_view_count", "instagram_data_source", "instagram_last_synced_at", "instagram_status",
    "youtube_url", "youtube_view_count", "youtube_data_source", "youtube_last_synced_at", "youtube_status",
    "other_url", "manual_historical_view_count", "cover_image_url",
    "published_at", "published_at_precision", "is_featured", "project_type", "series_id", "status",
    "client_name", "like_count", "comment_count", "share_count", "save_count", "display_order",
  ],
  work_tags: ["work_id", "tag_id"],
  work_outcomes: ["id", "work_id", "category", "content", "sort_order"],
  work_metrics_history: ["id", "work_id", "platform", "recorded_at", "view_count"],
  site_profile: ["id", "name_zh", "name_en", "title_primary", "subtitle", "bio_paragraphs", "current_role_text", "avatar_url", "status"],
  profile_cases: ["id", "profile_id", "label", "sort_order"],
  profile_experience: ["id", "profile_id", "sort_order"],
  profile_awards: ["id", "profile_id", "name", "organizer", "year", "description", "link_url", "sort_order", "is_visible"],
  profile_services: ["id", "profile_id", "label", "href", "sort_order", "is_visible"],
  site_settings: [
    "id", "announcement_enabled", "announcement_text", "announcement_url",
    "contact_tagline", "contact_email", "contact_instagram_url", "contact_threads_url",
    "ranking_display_count", "latest_display_count", "contact_intro_text", "contact_tags",
    "corporate_section_enabled", "corporate_service_name", "corporate_contact_email", "corporate_button_text",
    "nav_courses_label",
  ],
  content_types: ["id", "key", "name_zh", "name_en", "icon", "sort_order", "is_visible"],
  clients: ["id", "name", "logo_url", "sort_order", "show_on_homepage"],
  courses: [
    "id", "name", "subtitle", "description", "cover_image_url", "price_label",
    "signup_url", "enrollment_status", "sort_order", "status",
  ],
  course_sessions: [
    "id", "course_id", "session_date", "start_time", "end_time", "city",
    "venue_name", "venue_address", "enrollment_status", "is_public",
  ],
};

async function checkTable(table, columns) {
  const url = `${SUPABASE_URL}/rest/v1/${table}?select=${columns.join(",")}&limit=1`;
  const res = await fetch(url, { headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` } });
  const body = await res.json();
  if (Array.isArray(body)) return { ok: true };
  if (body?.code === "42703") {
    const missing = body.message?.match(/column ([\w.]+) does not exist/i)?.[1] ?? body.message;
    return { ok: false, reason: `缺少欄位：${missing}` };
  }
  if (body?.code === "42P01" || body?.code === "PGRST205" || /does not exist|could not find the table/i.test(body?.message ?? "")) {
    return { ok: false, reason: `資料表不存在：${body.message}` };
  }
  // 其他錯誤（例如權限）不算「結構」問題，視為結構OK但另外列出提醒
  if (body?.code) return { ok: true, warning: `${body.code}: ${body.message}` };
  return { ok: true };
}

const results = [];
for (const [table, columns] of Object.entries(TABLE_COLUMNS)) {
  // eslint-disable-next-line no-await-in-loop
  const result = await checkTable(table, columns);
  results.push({ table, ...result });
}

console.log("=== 資料庫結構檢查結果 ===\n");
let allOk = true;
for (const r of results) {
  if (r.ok) {
    console.log(`✅ ${r.table}${r.warning ? `（提醒：${r.warning}）` : ""}`);
  } else {
    allOk = false;
    console.log(`❌ ${r.table} — ${r.reason}`);
  }
}

console.log("");
if (allOk) {
  console.log("✅ 全部通過：目前正式資料庫結構跟程式碼需要的欄位/資料表完全一致。");
  process.exit(0);
} else {
  console.log("❌ 有缺少的欄位/資料表，請先在 Supabase SQL Editor 執行對應的 migration，");
  console.log("   確認這支腳本全部顯示 ✅ 之後，才可以把依賴這些欄位的功能視為完成並部署。");
  process.exit(1);
}
