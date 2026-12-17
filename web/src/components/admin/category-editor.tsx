"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { describeAdminError } from "@/lib/admin-error";
import type { Category } from "@/types/database";

function tempKey() {
  return `tmp-${Math.random().toString(36).slice(2)}`;
}

type Row = Omit<Category, "key"> & { key: string; _isNew?: boolean };

export function CategoryEditor({
  initialCategories,
  usageCount,
}: {
  initialCategories: Category[];
  usageCount: Record<string, number>;
}) {
  const [rows, setRows] = useState<Row[]>(initialCategories);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function update(id: string, patch: Partial<Row>) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  function move(index: number, dir: -1 | 1) {
    setRows((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((r, i) => ({ ...r, sort_order: i + 1 }));
    });
  }

  function addNew() {
    const now = new Date().toISOString();
    setRows((prev) => [
      ...prev,
      {
        id: tempKey(),
        key: "",
        display_name_short: "",
        display_name_full: "",
        sort_order: prev.length + 1,
        is_visible: true,
        created_at: now,
        _isNew: true,
      },
    ]);
  }

  async function saveRow(row: Row) {
    setSaving(row.id);
    setMessage(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      if (row._isNew) {
        if (!row.key.trim()) throw new Error("請先填寫英文代稱（key），例如 new_category");
        const { data, error } = await supabase
          .from("categories")
          .insert({
            key: row.key.trim(),
            display_name_short: row.display_name_short,
            display_name_full: row.display_name_full,
            sort_order: row.sort_order,
            is_visible: row.is_visible,
          })
          .select()
          .single();
        if (error) throw error;
        setRows((prev) => prev.map((r) => (r.id === row.id ? { ...(data as Category) } : r)));
      } else {
        const { error } = await supabase
          .from("categories")
          .update({
            display_name_short: row.display_name_short,
            display_name_full: row.display_name_full,
            sort_order: row.sort_order,
            is_visible: row.is_visible,
          })
          .eq("id", row.id);
        if (error) throw error;
      }
      setMessage({ type: "ok", text: `「${row.display_name_short}」已儲存。` });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("儲存產業分類", e) });
    } finally {
      setSaving(null);
    }
  }

  async function deleteRow(row: Row) {
    const count = usageCount[row.id] ?? 0;
    if (count > 0) {
      const ok = window.confirm(
        `目前有 ${count} 支作品使用「${row.display_name_short}」這個產業分類。刪除後這些作品的產業分類會變成空白（不會刪除作品本身），需要您之後在作品管理裡重新指定分類。確定要刪除嗎？`
      );
      if (!ok) return;
    }
    setSaving(row.id);
    try {
      if (!row._isNew) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const supabase: any = createClient();
        const { error } = await supabase.from("categories").delete().eq("id", row.id);
        if (error) throw error;
      }
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      setMessage({ type: "ok", text: `「${row.display_name_short}」已刪除。` });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("刪除產業分類", e) });
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500">
        「顯示」關閉的分類不會出現在前台，但資料仍保留；刪除有作品使用的分類前會先提醒您，作品本身不會被刪除。
      </p>
      {message && (
        <p className={`text-xs ${message.type === "ok" ? "text-green-700" : "text-red-600"}`}>{message.text}</p>
      )}
      <div className="space-y-2">
        {rows.map((row, i) => (
          <div key={row.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-3">
            <div className="flex flex-col gap-0.5">
              <button
                type="button"
                disabled={i === 0}
                onClick={() => move(i, -1)}
                className="text-xs text-slate-400 disabled:opacity-20"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={i === rows.length - 1}
                onClick={() => move(i, 1)}
                className="text-xs text-slate-400 disabled:opacity-20"
              >
                ↓
              </button>
            </div>
            <input
              value={row.display_name_short}
              onChange={(e) => update(row.id, { display_name_short: e.target.value })}
              placeholder="簡稱（卡片/選單用）"
              className="w-28 rounded border border-slate-200 px-2 py-1 text-sm"
            />
            <input
              value={row.display_name_full}
              onChange={(e) => update(row.id, { display_name_full: e.target.value })}
              placeholder="全名（卡片標題用）"
              className="w-44 rounded border border-slate-200 px-2 py-1 text-sm"
            />
            {row._isNew && (
              <input
                value={row.key}
                onChange={(e) => update(row.id, { key: e.target.value.trim() })}
                placeholder="英文代稱 key（例如 new_category）"
                className="w-48 rounded border border-slate-200 px-2 py-1 font-mono text-xs"
              />
            )}
            <label className="flex items-center gap-1 text-xs text-slate-500">
              <input
                type="checkbox"
                checked={row.is_visible}
                onChange={(e) => update(row.id, { is_visible: e.target.checked })}
              />
              顯示
            </label>
            <span className="text-xs text-slate-400">{usageCount[row.id] ?? 0} 支作品使用中</span>
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                disabled={saving === row.id}
                onClick={() => saveRow(row)}
                className="rounded bg-[#182569] px-3 py-1 text-xs font-bold text-white disabled:opacity-50"
              >
                儲存
              </button>
              <button
                type="button"
                disabled={saving === row.id}
                onClick={() => deleteRow(row)}
                className="rounded border border-red-300 px-3 py-1 text-xs text-red-600 disabled:opacity-50"
              >
                刪除
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={addNew}
        className="rounded-full border-2 border-[#182569] px-4 py-1.5 text-xs font-bold text-[#182569] hover:bg-slate-50"
      >
        ＋新增產業分類
      </button>
    </div>
  );
}
