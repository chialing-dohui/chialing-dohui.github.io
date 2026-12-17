/**
 * 把 Supabase／PostgREST 回傳的原始錯誤，轉成非工程背景也看得懂的繁體中文訊息。
 * 原則：不捏造原因——能辨識的錯誤類型才給出具體建議，辨識不出來的一律附上
 * 原始錯誤代碼/訊息，讓開發者（或您複製貼給開發者）能進一步排查，不會假裝
 * 「已經修好」。
 */

interface SupabaseErrorLike {
  code?: string;
  message?: string;
  details?: string | null;
  hint?: string | null;
}

function asErrorLike(e: unknown): SupabaseErrorLike {
  if (e && typeof e === "object") return e as SupabaseErrorLike;
  return { message: String(e) };
}

/**
 * @param action 操作名稱，例如「新增作品」「封面上傳」「新增業主」
 * @param e 原始錯誤（Supabase client 拋出的 error 物件，或 fetch 失敗的 Error）
 */
export function describeAdminError(action: string, e: unknown): string {
  // 網路層級失敗（連不上 Supabase，不是資料庫拒絕）
  if (e instanceof TypeError && /fetch/i.test(e.message)) {
    return `${action}失敗：網路連線失敗，請檢查網路連線後重試。`;
  }

  const err = asErrorLike(e);
  const code = err.code;
  const msg = err.message ?? "";

  if (code === "42P01" || /relation .* does not exist/i.test(msg)) {
    return `${action}失敗：資料庫尚未建立對應的資料表（${msg.match(/relation "?([\w.]+)"?/i)?.[1] ?? msg}）。請確認最新的 SQL migration 已經在 Supabase SQL Editor 執行。`;
  }
  if (code === "42703" || /column .* does not exist/i.test(msg)) {
    return `${action}失敗：資料庫結構尚未更新（缺少欄位：${msg.match(/column "?([\w.]+)"?/i)?.[1] ?? msg}）。請確認最新的 SQL migration 已經在 Supabase SQL Editor 執行。`;
  }
  if (code === "42501" || /permission denied/i.test(msg)) {
    return `${action}失敗：資料庫寫入權限不足（${msg}）。請確認您已登入管理者帳號，或聯絡開發者檢查 Supabase 的 GRANT／RLS 權限設定。`;
  }
  if (code === "23505" || /duplicate key/i.test(msg)) {
    return `${action}失敗：資料重複（${msg}），請確認網址或名稱沒有跟其他資料衝突。`;
  }
  if (code === "23503" || /foreign key/i.test(msg)) {
    return `${action}失敗：關聯資料有誤（${msg}），請確認選擇的分類／業主／標籤仍然存在。`;
  }
  if (code === "22P02" || /invalid input syntax/i.test(msg)) {
    return `${action}失敗：有欄位的格式不正確（${msg}），請檢查日期、數字欄位是否填寫正確。`;
  }
  if (code === "PGRST301" || /JWT expired/i.test(msg)) {
    return `${action}失敗：登入狀態已過期，請重新整理頁面並重新登入後再試一次。`;
  }
  if (/StorageApiError|storage/i.test(msg) && /size|too large/i.test(msg)) {
    return `${action}失敗：圖片超過檔案大小限制，請改用較小的圖片。`;
  }

  // 無法辨識的錯誤：附上完整原始訊息＋代碼，不捏造原因
  return `${action}失敗：${msg}${code ? `（錯誤代碼：${code}）` : ""}`;
}
