"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { describeAdminError } from "@/lib/admin-error";
import type { ContentType } from "@/types/database";

function tempKey() {
  return `tmp-${Math.random().toString(36).slice(2)}`;
}

type Row = Omit<ContentType, "key"> & { key: string; _isNew?: boolean };

export function ContentTypeEditor({
  initialContentTypes,
  usageCount,
}: {
  initialContentTypes: ContentType[];
  usageCount: Record<string, number>;
}) {
  const [rows, setRows] = useState<Row[]>(initialContentTypes);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function update(key: string, patch: Partial<Row>) {
    setRows((prev) => prev.map((r) => (r.id === key ? { ...r, ...patch } : r)));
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
        name_zh: "",
        name_en: "",
        icon: "✦",
        sort_order: prev.length + 1,
        is_visible: true,
        created_at: now,
        updated_at: now,
        _isNew: true,
      },
    ]);
  }

  async function saveRow(row: Row) {
    setSaving(row.id);
    setMessage(null);
    try {
      // 已知的 Supabase-js 型別推斷限制（手寫 Database 型別非 CLI 產生），
      // upsert/insert 在這裡會被推成 never，用 any 繞過，不影響執行期正確性。
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      if (row._isNew) {
        if (!row.key.trim()) throw new Error("請先填寫英文代稱（key），例如 creative_concepts");
        const { data, error } = await supabase
          .from("content_types")
          .insert({
            key: row.key.trim(),
            name_zh: row.name_zh,
            name_en: row.name_en,
            icon: row.icon,
            sort_order: row.sort_order,
            is_visible: row.is_visible,
          })
          .select()
          .single();
        if (error) throw error;
        setRows((prev) => prev.map((r) => (r.id === row.id ? { ...(data as ContentType) } : r)));
      } else {
        const { error } = await supabase
          .from("content_types")
          .update({
            name_zh: row.name_zh,
            name_en: row.name_en,
            icon: row.icon,
            sort_order: row.sort_order,
            is_visible: row.is_visible,
          })
          .eq("id", row.id);
        if (error) throw error;
      }
      setMessage({ type: "ok", text: `「${row.name_zh}」已儲存。` });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("儲存內容類型", e) });
    } finally {
      setSaving(null);
    }
  }

  async function deleteRow(row: Row) {
    const count = usageCount[row.id] ?? 0;
    if (count > 0) {
      const ok = window.confirm(
        `目前有 ${count} 支作品使用「${row.name_zh}」這個內容類型。刪除後這些作品的內容類型會變成空白（不會刪除作品本身）。確定要刪除嗎？`
      );
      if (!ok) return;
    }
    setSaving(row.id);
    try {
      if (!row._isNew) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const supabase: any = createClient();
        const { error } = await supabase.from("content_types").delete().eq("id", row.id);
        if (error) throw error;
      }
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      setMessage({ type: "ok", text: `「${row.name_zh}」已刪除。` });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("刪除內容類型", e) });
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-deep-blue/50">
        「顯示」關閉的類型不會出現在前台，但資料仍保留；刪除有作品使用的類型前會先提醒您。
      </p>
      {message && (
        <p className={`text-xs ${message.type === "ok" ? "text-green-700" : "text-red-600"}`}>{message.text}</p>
      )}
      <div className="space-y-2">
        {rows.map((row, i) => (
          <div key={row.id} className="flex flex-wrap items-center gap-2 rounded border border-deep-blue/10 p-3">
            <div className="flex flex-col gap-0.5">
              <button
                type="button"
                disabled={i === 0}
                onClick={() => move(i, -1)}
                className="text-xs text-deep-blue/50 disabled:opacity-20"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={i === rows.length - 1}
                onClick={() => move(i, 1)}
                className="text-xs text-deep-blue/50 disabled:opacity-20"
              >
                ↓
              </button>
            </div>
            <input
              value={row.icon ?? ""}
              onChange={(e) => update(row.id, { icon: e.target.value })}
              placeholder="圖示"
              className="w-12 rounded border border-deep-blue/20 px-2 py-1 text-center text-sm"
            />
            <input
              value={row.name_zh}
              onChange={(e) => update(row.id, { name_zh: e.target.value })}
              placeholder="中文名稱"
              className="w-32 rounded border border-deep-blue/20 px-2 py-1 text-sm"
            />
            <input
              value={row.name_en}
              onChange={(e) => update(row.id, { name_en: e.target.value })}
              placeholder="英文名稱"
              className="w-40 rounded border border-deep-blue/20 px-2 py-1 text-sm"
            />
            {row._isNew && (
              <input
                value={row.key}
                onChange={(e) => update(row.id, { key: e.target.value.trim() })}
                placeholder="英文代稱 key（例如 new_type）"
                className="w-44 rounded border border-deep-blue/20 px-2 py-1 font-mono text-xs"
              />
            )}
            <label className="flex items-center gap-1 text-xs text-deep-blue/60">
              <input
                type="checkbox"
                checked={row.is_visible}
                onChange={(e) => update(row.id, { is_visible: e.target.checked })}
              />
              顯示
            </label>
            <span className="text-xs text-deep-blue/40">{usageCount[row.id] ?? 0} 支作品使用中</span>
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                disabled={saving === row.id}
                onClick={() => saveRow(row)}
                className="rounded bg-deep-blue px-3 py-1 text-xs font-bold text-white disabled:opacity-50"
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
        className="rounded-full border-2 border-deep-blue px-4 py-1.5 text-xs font-bold text-deep-blue hover:bg-ice-blue/40"
      >
        ＋新增內容類型
      </button>
    </div>
  );
}
