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

  const { data: contentTypes, error: ctError } = await supabase.from("content_types").select("id, key");
  if (ctError) {
    console.error("❌ 讀取 content_types 失敗，請確認 0007 migration 是否已套用：", ctError.message);
    process.exit(1);
  }
  const contentTypeIdByKey = Object.fromEntries(contentTypes.map((c) => [c.key, c.id]));

  // 業主：確保 CSV 裡出現過的每個業主名稱在 clients 表都有一列（沒有就新增，
  // 已存在的不覆蓋排序/Logo/首頁顯示設定），這樣匯入作品後業主管理頁立刻看得到。
  const clientNames = [...new Set(rows.map((r) => r.client_name).filter(Boolean))];
  for (const [i, name] of clientNames.entries()) {
    const { data: existing } = await supabase.from("clients").select("id").eq("name", name).maybeSingle();
    if (!existing) {
      const { error } = await supabase.from("clients").insert({ name, sort_order: i + 1 });
      if (error) console.error(`❌ 業主「${name}」建立失敗：`, error.message);
    }
  }

  for (const row of rows) {
    const categoryKey = resolveCategoryKey(row.suggested_category, row.project_type);
    const categoryId = categoryKey ? categoryIdByKey[categoryKey] ?? null : null;
    const contentTypeId = row.content_type_key ? contentTypeIdByKey[row.content_type_key] ?? null : null;

    const payload = {
      title: row.title,
      client_name: row.client_name,
      category_id: categoryId,
      primary_content_type_id: contentTypeId,
      project_type: row.project_type || "standard",
      // series_id 故意留空：您指示特殊企劃系列細節由後台自行補充，這裡不自動建立/連結系列
      // Instagram／YouTube 分開存，CSV 裡沒填的欄位一律是 null（不是空字串、不是0）
      instagram_url: row.instagram_url || null,
      instagram_view_count: toNullableInt(row.instagram_view_count),
      instagram_data_source: row.instagram_url ? row.data_source || "manual" : null,
      youtube_url: row.youtube_url || null,
      youtube_view_count: toNullableInt(row.youtube_view_count),
      youtube_data_source: row.youtube_url ? row.data_source || "manual" : null,
      other_url: row.other_url || null,
      cover_image_url: `/images/works/${row.cover_image_file}`,
      published_at: row.published_at || null,
      published_at_precision: row.published_at_precision === "完整日期"
        ? "day"
        : row.published_at_precision === "年月"
          ? "month"
          : row.published_at_precision === "僅年份"
            ? "year"
            : null,
      like_count: toNullableInt(row.like_count),
      comment_count: toNullableInt(row.comment_count),
      share_count: toNullableInt(row.share_count),
      save_count: toNullableInt(row.save_count),
      summary: row.summary,
      // 一律先存成草稿，待您在後台確認分類／精選／系列細節後再手動發佈
      status: "draft",
      is_featured: false,
    };

    // 大部分作品都有 instagram_url，可以直接用它當 upsert 的判斷依據（重複執行不會重複新增）。
    // work-04 這類典藏影片沒有 instagram_url／youtube_url，改成先查「同標題是否已存在」，
    // 存在就更新、不存在才新增，一樣能安全重複執行這支腳本。
    let error;
    let workId;
    if (payload.instagram_url) {
      const { data, error: upsertError } = await supabase
        .from("works")
        .upsert(payload, { onConflict: "instagram_url" })
        .select("id")
        .single();
      error = upsertError;
      workId = data?.id;
    } else {
      const { data: existing } = await supabase
        .from("works")
        .select("id")
        .eq("title", payload.title)
        .maybeSingle();
      if (existing) {
        ({ error } = await supabase.from("works").update(payload).eq("id", existing.id));
        workId = existing.id;
      } else {
        const { data, error: insertError } = await supabase.from("works").insert(payload).select("id").single();
        error = insertError;
        workId = data?.id;
      }
    }

    if (error) {
      console.error(`❌ [${row.work_id}] ${row.title} 匯入失敗：`, error.message);
      continue;
    }

    console.log(`✅ [${row.work_id}] ${row.title} 已匯入（草稿狀態）`);

    // 次要內容標籤（例如 Cover、二創）：CSV 用「｜」分隔多個標籤
    const tagNames = (row.secondary_tags || "")
      .split("｜")
      .map((t) => t.trim())
      .filter(Boolean);
    if (workId && tagNames.length > 0) {
      const tagIds = [];
      for (const name of tagNames) {
        const { data: existingTag } = await supabase.from("tags").select("id").eq("name", name).maybeSingle();
        if (existingTag) {
          tagIds.push(existingTag.id);
        } else {
          const { data: newTag, error: tagError } = await supabase
            .from("tags")
            .insert({ name })
            .select("id")
            .single();
          if (tagError) console.error(`❌ 標籤「${name}」建立失敗：`, tagError.message);
          else tagIds.push(newTag.id);
        }
      }
      await supabase.from("work_tags").delete().eq("work_id", workId);
      if (tagIds.length > 0) {
        await supabase.from("work_tags").insert(tagIds.map((tagId) => ({ work_id: workId, tag_id: tagId })));
      }
    }
  }

  console.log("\n完成。所有作品都先存成「草稿」狀態，請到後台檢查無誤後再手動發佈。");
}

main();
