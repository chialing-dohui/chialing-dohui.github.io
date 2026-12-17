"use client";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { CategoryEditor } from "@/components/admin/category-editor";
import { useAdminQuery } from "@/lib/use-admin-query";
import type { Category, Work } from "@/types/database";

async function fetchCategories() {
  const supabase = createClient();
  const [{ data: categories, error }, { data: works }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("works").select("id, category_id"),
  ]);
  if (error) throw error;

  const usageCount = new Map<string, number>();
  for (const w of (works ?? []) as Pick<Work, "category_id">[]) {
    if (!w.category_id) continue;
    usageCount.set(w.category_id, (usageCount.get(w.category_id) ?? 0) + 1);
  }

  return {
    categories: (categories ?? []) as Category[],
    usageCount: Object.fromEntries(usageCount),
  };
}

export default function AdminCategoriesPage() {
  const { data, error, loading } = useAdminQuery(fetchCategories);

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-slate-500">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定。
      </div>
    );
  }

  if (loading || !data) {
    return <div className="text-sm text-slate-400">讀取中...</div>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[#182569]">產業分類管理</h1>
      {error && <p className="text-xs text-red-600">讀取失敗：{error}</p>}
      <CategoryEditor initialCategories={data.categories} usageCount={data.usageCount} />
    </div>
  );
}
