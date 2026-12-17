"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";

export type AdminSessionStatus = "loading" | "authed" | "anon" | "not-configured";

/**
 * 後台登入狀態——完全在瀏覽器裡用 Supabase Auth 的 session 判斷，不依賴
 * Next.js middleware／伺服器端 cookie（GitHub Pages 純靜態主機沒有伺服器，
 * middleware 在那裡完全無法執行）。
 *
 * 這裡的檢查只是「要不要顯示後台介面」的畫面判斷（UX），不是真正的安全防線：
 * 真正擋住未登入訪客讀取草稿、或擋住任何人寫入資料的，是 Supabase 的 RLS
 * 權限規則（supabase/migrations/0002_rls_policies.sql 等）——不論這支程式
 * 碼本身寫得對不對，資料庫本身永遠只讓已登入者讀草稿、寫入任何資料，
 * 一般訪客無論如何都拿不到、改不了。見 PROJECT_PLAN.md 架構說明第4節。
 */
export function useAdminSession() {
  const [status, setStatus] = useState<AdminSessionStatus>("loading");
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setStatus("not-configured");
      return;
    }
    const supabase = createClient();
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setStatus(data.session ? "authed" : "anon");
      setEmail(data.session?.user.email ?? null);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setStatus(session ? "authed" : "anon");
      setEmail(session?.user.email ?? null);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  return { status, email };
}
