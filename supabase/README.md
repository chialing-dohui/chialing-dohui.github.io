# Supabase 設定說明（這部分需要您親自操作）

這個資料夾裡的 SQL 檔案只是「設計圖」，**目前還沒有任何 Supabase 專案存在**，我也沒有自行申請任何帳號或付費服務。以下是您之後要實際啟用 Supabase 時，可以照著做的步驟。**現在不用急著做，等您準備好要進入「真的連資料庫」的階段再做也可以。**

## 這個資料夾裡有什麼

```
supabase/
  migrations/
    0001_init_schema.sql      ← 建立8張資料表
    0002_rls_policies.sql     ← 設定資料存取權限（誰能讀/誰能寫）
    0003_seed_categories.sql  ← 寫入四大分類的固定資料
  README.md                   ← 本檔案
```

## 步驟一：註冊 Supabase 帳號、建立專案

1. 到 https://supabase.com ，用您的 Email 或 GitHub 帳號註冊（**免費方案即可**，個人作品集網站的用量完全在免費額度內，不需要輸入信用卡）。
2. 登入後點「New Project」。
3. 專案名稱可以取 `chialing-portfolio` 之類好辨識的名字。
4. 資料庫密碼：系統會請您設一組資料庫密碼——**這組密碼請您自己保管，不需要告訴我**。
5. 地區（Region）建議選離台灣近的，例如 Singapore（新加坡）。
6. 建立後，等待約1-2分鐘讓 Supabase 把專案準備好。

## 步驟二：取得連線金鑰（Key）

1. 專案建立好後，左側選單點 **Project Settings → API**。
2. 您會看到三個重要資訊：
   - **Project URL**（長得像 `https://xxxxx.supabase.co`）
   - **anon public key**（一長串英數字，給瀏覽器用，是「唯讀為主」的金鑰）
   - **service_role key**（另一長串英數字，⚠️ 權限最高、等於資料庫的萬能鑰匙，**絕對不能外流、不能放進會被看到的程式碼裡**）
3. 把這三個值填進 `web/.env.local`（複製 `web/.env.local.example` 改名使用，裡面有說明哪個值填哪裡）。

> **這幾把金鑰請您自己貼到 `.env.local` 檔案裡，不需要在對話中告訴我**——這個檔案已經被設定成不會被 git 追蹤、不會被上傳分享。

## 步驟三：套用資料庫結構（執行 migrations）

有兩種方式，選一種您覺得順手的就好：

**方式A：用 Supabase 網頁後台的 SQL Editor（最簡單，推薦新手）**
1. 左側選單點 **SQL Editor**。
2. 依序打開 `0001_init_schema.sql` → 複製全部內容 → 貼到 SQL Editor → 按執行（Run）。
3. 同樣的方式，依序執行 `0002_rls_policies.sql`、`0003_seed_categories.sql`（**順序很重要**，因為後面的檔案會用到前面建好的表）。
4. 執行完後，左側選單點 **Table Editor**，應該會看到 8 張表：`categories`、`tags`、`works`、`work_tags`、`work_outcomes`、`project_series`、`series_images`、`work_metrics_history`，`categories` 表裡應該已經有4筆分類資料。

**方式B：用 Supabase CLI（進階，如果您之後想要更自動化的流程）**
我可以在您需要時，教您安裝 Supabase CLI、設定 `supabase link`，之後每次異動資料庫結構都能用指令一次套用，這部分屆時再詳細指引。

## 步驟四：建立您的管理者登入帳號

這個網站**不開放公開註冊**，所以您的後台帳號要用下面方式手動建立：

1. Supabase 後台左側選單點 **Authentication → Users**。
2. 點「Add user」→「Create new user」。
3. 輸入您要用來登入後台的 Email 跟密碼（**這組密碼只有您知道，不需要告訴我**）。
4. 建立好後，之後就可以用這組帳密登入我們做的後台登入頁（`/admin/login`）。

## 步驟五：（之後）匯入8支現有作品的真實資料

等您完成以上步驟、也確認好 `PORTFOLIO_MIGRATION.md` 裡待確認的分類與精選案例設定後，告訴我一聲，我會帶您執行 `web/scripts/import-works.mjs` 這支匯入程式，把8支作品的真實資料寫進資料庫（詳見 `web/scripts/README.md`）。匯入後所有作品會先是「草稿」狀態，需要您在後台確認無誤後才手動發佈。

---

**安全提醒**：`service_role key` 權限等同於直接操作整個資料庫，請不要把它寫進任何會被 commit 到 GitHub 的檔案、也不要分享給不信任的對象。我們的 `.gitignore` 已經設定好排除 `.env.local`，但請您自己也留意不要手滑貼到別的地方（例如截圖分享畫面時）。
