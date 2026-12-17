"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";

/**
 * 後台登入頁——Email＋密碼，僅限管理者，不開放註冊（PROJECT_PLAN.md 第6/7節）。
 * 帳號本身請依 supabase/README.md 步驟四，在 Supabase 後台手動建立。
 */
export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-sm px-5 py-20 text-center text-sm text-deep-blue/60">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code>{" "}
        完成設定，才能使用後台登入。
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("登入失敗，請確認帳號密碼是否正確。");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5">
      <h1 className="mb-6 text-2xl font-bold text-deep-blue">後台登入</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs text-deep-blue/60">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-deep-blue/20 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-deep-blue/60">密碼</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-deep-blue/20 px-3 py-2 text-sm"
          />
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-deep-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? "登入中..." : "登入"}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-deep-blue/40">
        本系統不開放註冊，帳號由管理者在 Supabase 後台手動建立。
      </p>
    </div>
  );
}
