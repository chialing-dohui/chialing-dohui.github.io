-- ============================================================================
-- 0006_site_settings.sql
-- 「課程招生公告」與「聯絡資訊」資料結構
--
-- 白話說明：首頁最上方的課程公告橫幅，跟「聯絡」頁的 email／Instagram／Threads，
-- 目前是寫死在程式碼裡的（要改就得改程式碼、重新部署）。這份 migration 把這兩塊
-- 改成跟 site_profile 一樣的「單一列」資料表，之後在後台就能直接編輯、儲存後
-- 立刻生效，不需要改程式碼或重新部署。
--
-- 套用順序：請在 0001～0005 都執行完之後，最後執行這份檔案。
-- ============================================================================

create table if not exists site_settings (
  id uuid primary key default '00000000-0000-0000-0000-000000000002'::uuid,

  -- 課程招生公告（首頁最上方橫幅）
  announcement_enabled boolean not null default true,   -- 關閉時整條橫幅不顯示
  announcement_text text,
  announcement_url text,

  -- 聯絡資訊（「聯絡」頁）
  contact_tagline text,
  contact_email text,
  contact_instagram_url text,
  contact_threads_url text,

  status text not null default 'draft' check (status in ('draft', 'published')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on site_settings;
create trigger trg_site_settings_updated_at
  before update on site_settings
  for each row execute function set_updated_at();

alter table site_settings enable row level security;

create policy "site_settings_public_read_published" on site_settings
  for select using (status = 'published' or auth.role() = 'authenticated');
create policy "site_settings_admin_write" on site_settings
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- 種子資料：沿用目前正式網站上「寫死」的真實內容，套用後立即可用，
-- 不需要您重新輸入一次。之後要改，直接在後台「網站設定」編輯即可。
insert into site_settings (
  id, announcement_enabled, announcement_text, announcement_url,
  contact_tagline, contact_email, contact_instagram_url, contact_threads_url,
  status
)
values (
  '00000000-0000-0000-0000-000000000002',
  true,
  '✦ 2027短影音課程 北中南開課中! →',
  'https://dohuidiary.pocketsite.app/',
  '歡迎一切有趣及合理的合作',
  'chialing@pluszeroplanet.tw',
  'https://www.instagram.com/dohui_diary/',
  'https://www.threads.com/@dohui_diary',
  'published'
)
on conflict (id) do nothing;
