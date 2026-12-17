-- ============================================================================
-- 0003_seed_categories.sql
-- 四大主分類種子資料（對應 PROJECT_PLAN.md 第4.1節，已與您確認定案的真實分類名稱）
-- 這是唯一「寫死」在 migration 裡的內容資料——因為四大分類是固定的、已確認的
-- 架構決策，不是作品內容，所以不算是捏造資料。
--
-- 2026-12-17 修正：display_name_full 原本誤植成比前台卡片設計稿更長的敘述文字
-- （例如「品牌／產品開箱、活動紀錄、品牌日常」），導致卡片文字被截斷；已改回
-- 跟 web/src/lib/works-data.ts 本機備援資料一致、原本確認定案的簡短版本。
-- ============================================================================

insert into categories (key, display_name_short, display_name_full, sort_order)
values
  ('film_media',        '影視娛樂', '節目／影視推廣', 1),
  ('brand_commercial',  '品牌商業', '品牌／商業合作', 2),
  ('personal_life',     '個人生活', '個人／生活風格', 3),
  ('public_affairs',    '公共議題', '政策／公共議題', 4)
on conflict (key) do nothing;
