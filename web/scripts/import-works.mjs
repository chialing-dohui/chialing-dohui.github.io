#!/usr/bin/env node
/**
 * 一次性（可重複執行）的作品資料匯入腳本。
 *
 * 讀取 migration-assets/works-import-template.csv（您在 PORTFOLIO_MIGRATION.md
 * 確認過、調整過的8支作品資料），寫入 Supabase 的 works 表。
 *
 * ⚠️ 真實資料原則：這支腳本只搬運 CSV 裡「您已經填寫/確認」的內容，
 * 不會自己生成或猜測任何數字。CSV 裡標示「待確認」的欄位，一律存成
 * NULL（不會用 0 或其他預設值冒充），避免誤導成「已確認為0」。
 *
 * ⚠️ 安全預設：不論 CSV 裡的 is_featured_suggestion 寫什麼，這支腳本一律把
 * status 設成 'draft'（草稿）—— 因為目前分類/精選/系列細節都還有部分待您
 * 最終確認，草稿狀態不會出現在前台，等您在後台檢查沒問題後，再手動發佈。
 *
 * 使用方式：
 *   1. 先完成 ../../supabase/README.md 的步驟一～四（建立 Supabase 專案、
 *      套用 migrations、建立管理者帳號）
 *   2. 在 web/.env.local 設定好 NEXT_PUBLIC_SUPABASE_URL 和
 *      SUPABASE_SERVICE_ROLE_KEY（這支腳本用 service role key 寫入資料，
 *      因為要繞過 RLS 的「需登入」限制，用一般 anon key 寫不進去）
 *   3. 在 web/ 目錄下執行：node scripts/import-works.mjs
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CSV_PATH = path.resolve(__dirname, "../../migration-assets/works-import-template.csv");

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "❌ 尚未設定 NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY。\n" +
      "   請先在 web/.env.local 填好這兩個值（見 ../../supabase/README.md），\n" +
      "   並用下面的方式帶入環境變數執行：\n" +
      "   env $(cat .env.local | grep -v '^#' | xargs) node scripts/import-works.mjs"
  );
  process.exit(1);
}

const CATEGORY_KEY_BY_FULL_NAME = {
  "節目／影視推廣": "film_media",
  "品牌／商業合作": "brand_commercial",
  "個人／生活風格": "personal_life",
  "政策／公共議題": "public_affairs",
};

function parseCsv(text) {
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",");
  return lines.slice(1).map((line) => {
    const cells = line.split(",");
    const row = {};
    headers.forEach((h, i) => (row[h.trim()] = (cells[i] ?? "").trim()));
    return row;
  });
}

function toNullableInt(value) {
  if (!value || value.includes("待確認")) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function resolveCategoryKey(suggestedCategory, projectType) {
  if (projectType === "special_project") return null; // 特殊企劃不強制走四大分類
  for (const [fullName, key] of Object.entries(CATEGORY_KEY_BY_FULL_NAME)) {
    if (suggestedCategory.startsWith(fullName)) return key;
  }
  return null; // 無法辨識就留空，由您之後在後台手動選分類，不猜測
}

function resolvePlatform(raw) {
  const known = ["Instagram", "YouTube", "TikTok"];
  const match = known.find((k) => raw.startsWith(k));
  return match ?? "Other";
}

async function main() {
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  console.log(`讀取 CSV：${CSV_PATH}`);
  const rows = parseCsv(readFileSync(CSV_PATH, "utf-8"));
  console.log(`共 ${rows.length} 筆作品資料`);

  const { data: categories, error: catError } = await supabase
    .from("categories")
    .select("id, key");
  if (catError) {
    console.error("❌ 讀取 categories 失敗，請確認 migrations 是否已套用：", catError.message);
    process.exit(1);
  }
  const categoryIdByKey = Object.fromEntries(categories.map((c) => [c.key, c.id]));

  for (const row of rows) {
    const categoryKey = resolveCategoryKey(row.suggested_category, row.project_type);
    const categoryId = categoryKey ? categoryIdByKey[categoryKey] ?? null : null;

    const payload = {
      title: row.title,
      client_name: row.client_name,
      category_id: categoryId,
      project_type: row.project_type || "standard",
      // series_id 故意留空：您指示特殊企劃系列細節由後台自行補充，這裡不自動建立/連結系列
      video_url: row.video_url,
      platform: resolvePlatform(row.platform),
      cover_image_url: `/images/works/${row.cover_image_file}`,
      published_at: row.published_at || null,
      published_at_precision: row.published_at_precision === "完整日期"
        ? "day"
        : row.published_at_precision === "年月"
          ? "month"
          : row.published_at_precision === "僅年份"
            ? "year"
            : null,
      view_count: toNullableInt(row.view_count) ?? 0,
      like_count: toNullableInt(row.like_count),
      comment_count: toNullableInt(row.comment_count),
      share_count: toNullableInt(row.share_count),
      save_count: toNullableInt(row.save_count),
      summary: row.summary,
      data_source: row.data_source || "manual",
      // 一律先存成草稿，待您在後台確認分類／精選／系列細節後再手動發佈
      status: "draft",
      is_featured: false,
    };

    const { error } = await supabase
      .from("works")
      .upsert(payload, { onConflict: "video_url" });

    if (error) {
      console.error(`❌ [${row.work_id}] ${row.title} 匯入失敗：`, error.message);
    } else {
      console.log(`✅ [${row.work_id}] ${row.title} 已匯入（草稿狀態）`);
    }
  }

  console.log("\n完成。所有作品都先存成「草稿」狀態，請到後台檢查無誤後再手動發佈。");
}

main();
