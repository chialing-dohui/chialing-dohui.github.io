# Supabase 設定說明（這部分需要您親自操作）

> 2026-12-17 更新（第十五輪）：新增 `supabase/full_init.sql`——把 `0001`～`0008`
> 這8份 migrations 依正確順序整合成同一份檔案，專門給「全新、空的」Supabase
> 專案使用，SQL Editor 貼一次就能執行完全部8份，不需要分8次複製貼上。
> 如果您的資料庫已經是空的（`public` schema 底下沒有任何資料表），步驟三
> 建議直接用這份檔案，不需要再逐份執行 `0001`～`0008`。
>
> 2026-12-17 更新（第十四輪）：新增 `0007_content_types.sql`（BROWSE BY CONTENT
> 七大內容類型）與 `0008_clients_and_settings.sql`（業主Logo／首頁展示數量／
> 合作洽詢設定），步驟三請依序執行到 `0008` 為止，其餘步驟不變。

這個資料夾裡的 SQL 檔案只是「設計圖」。以下是您實際啟用 Supabase 時，可以照著做的步驟。

## 這個資料夾裡有什麼

```
supabase/
  full_init.sql               ← 0001～0008整合成一份，給「全新、空的」專案一次執行用
  migrations/
    0001_init_schema.sql      ← 建立8張資料表（works 新增 Instagram／YouTube 分開的網址＋瀏覽數欄位）
    0002_rls_policies.sql     ← 設定資料存取權限（誰能讀/誰能寫）
    0003_seed_categories.sql  ← 寫入四大分類的固定資料
    0004_storage_setup.sql    ← 建立 media 儲存桶（作品封面／系列圖片上傳用）
    0005_profile_schema.sql   ← 建立「個人品牌管理／ABOUT ME」資料表，並寫入您目前的正式文案
    0006_site_settings.sql    ← 建立「課程公告」與「聯絡資訊」資料表，並寫入您目前的正式內容
    0007_content_types.sql    ← 建立「BROWSE BY CONTENT」七大內容類型資料表，串接次要標籤
    0008_clients_and_settings.sql ← 業主Logo／排序／首頁顯示，＋首頁展示數量／合作洽詢文案設定
  README.md                   ← 本檔案
```

## 步驟一：註冊 Supabase 帳號、建立專案 ✅ 已完成

專案名稱 `chialing-portfolio-tokyo`，地區 Tokyo。

## 步驟二：取得連線金鑰（Key）✅ 已完成

您提供的 Project URL 與 Publishable Key 已經填進 `web/.env.local` 的
`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`（新版 Supabase
把「anon public key」改名叫「Publishable key」，功能和安全性都一樣，可以
安全地讓瀏覽器讀取）。

**還差一步，只有這個需要您親自操作**：

1. Supabase 後台左側選單點 **Project Settings → API Keys**。
2. 找到 **Secret keys**（新版介面；舊版介面叫 **service_role key**）那一欄，
   按「Reveal」或眼睛圖示顯示完整金鑰，複製起來。
3. 打開 `web/.env.local`（一般文字編輯器即可，例如記事本/TextEdit），
   找到這一行：
   ```
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
   把 `your-service-role-key` 換成您剛剛複製的那串金鑰，存檔。

> ⚠️ **這把金鑰請直接貼在檔案裡，不需要、也請不要在對話中告訴我**——
> 它的權限等同資料庫萬能鑰匙，`.env.local` 已經設定成不會被 git 追蹤、
> 不會被上傳分享，只會留在您自己的電腦上。

## 步驟三：套用資料庫結構（執行 migrations）

**如果您的資料庫目前完全是空的**（例如在 SQL Editor 執行過資料表檢查、結果是
0 rows），最簡單的做法：

1. 左側選單點 **SQL Editor** → **New query**。
2. 打開 `supabase/full_init.sql`，複製全部內容，貼到 SQL Editor，按執行（Run），
   確認畫面顯示 **Success**。這一份已經把下面的 `0001`～`0008` 依正確順序整合
   在一起，一次執行就等於把8份都跑過一次。
3. 直接跳到下面的步驟4確認結果。

**如果您之前已經執行過部分 migrations**（資料庫不是完全空的），請改成逐份
執行缺少的編號檔案，不要使用 `full_init.sql`（避免已存在的表／資料被重複處理）：

1. 左側選單點 **SQL Editor** → **New query**。
2. 依序打開 `0001_init_schema.sql` → 複製全部內容 → 貼到 SQL Editor → 按執行（Run），
   確認畫面顯示 **Success**。
3. 用同樣的方式，**依序**執行 `0002_rls_policies.sql`、`0003_seed_categories.sql`、
   `0004_storage_setup.sql`、`0005_profile_schema.sql`、`0006_site_settings.sql`、
   `0007_content_types.sql`、`0008_clients_and_settings.sql`
   （**順序很重要**，因為後面的檔案會用到前面建好的表；每份都建議另開一個 New query，
   執行完確認 Success 再開下一份）。
4. 執行完後，左側選單點 **Table Editor**，應該會看到 15 張表：`categories`、`tags`、
   `works`、`work_tags`、`work_outcomes`、`project_series`、`series_images`、
   `work_metrics_history`、`site_profile`、`profile_cases`、`profile_experience`、
   `site_settings`、`content_types`、`clients`。`categories` 應該有4筆分類資料；
   `content_types` 應該有7筆資料（創意企劃／商業廣告／品牌產品／生活紀實／活動花絮／
   知識解說／訪談故事）；`site_profile`／`profile_cases`／`profile_experience` 應該
   已經有您的「關於我」正式文案；`site_settings` 應該已經有一筆課程公告＋聯絡資訊的
   資料；`clients` 一開始會是空的，執行完步驟五的匯入腳本後才會自動建立業主資料。
5. 左側選單點 **Storage**，應該會看到一個叫 `media` 的儲存桶（bucket）。

如果某一步出現紅字錯誤訊息，請把錯誤訊息截圖給我，不要自己嘗試修改 SQL 內容。

## 步驟四：建立您的管理者登入帳號

這個網站**不開放公開註冊**，所以您的後台帳號要用下面方式手動建立：

1. Supabase 後台左側選單點 **Authentication → Users**。
2. 點「Add user」→「Create new user」。
3. 輸入您要用來登入後台的 Email 跟密碼（**這組密碼只有您知道，不需要告訴我**）。
   建議勾選「Auto Confirm User」（如果有這個選項），這樣不需要收驗證信就能馬上登入。
4. 建立好後，之後就可以用這組帳密登入我們做的後台登入頁（`/admin/login`）。

## 步驟五：匯入8支現有作品的真實資料

等您完成步驟三、四後，請在 `web/` 目錄下（終端機／Terminal）執行：

```bash
cd web
env $(cat .env.local | grep -v '^#' | xargs) node scripts/import-works.mjs
```

這支腳本只搬運 `migration-assets/works-import-template.csv` 裡已經確認過的8支作品資料，
不會自己生成或猜測任何數字；匯入後所有作品會先是「草稿」狀態，需要您在後台確認無誤後
才手動發佈。執行完告訴我結果（成功/失敗訊息都可以直接貼給我），我再協助檢查。

---

**安全提醒**：`service_role key` 權限等同於直接操作整個資料庫，請不要把它寫進任何會被 commit 到 GitHub 的檔案、也不要分享給不信任的對象。我們的 `.gitignore` 已經設定好排除 `.env.local`，但請您自己也留意不要手滑貼到別的地方（例如截圖分享畫面時）。
