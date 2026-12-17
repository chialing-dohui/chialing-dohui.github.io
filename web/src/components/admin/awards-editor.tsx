"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { describeAdminError } from "@/lib/admin-error";
import { PROFILE_ID } from "@/lib/profile-constants";
import type { ProfileAward } from "@/types/database";

function tempKey() {
  return `tmp-${Math.random().toString(36).slice(2)}`;
}

type Row = Omit<ProfileAward, "id"> & { id: string; _isNew?: boolean };

/**
 * ABOUT ME／AWARDS 獲獎紀錄——每一列獨立新增/編輯/刪除/排序/顯示切換，
 * 跟 ContentTypeEditor 用同一套「逐列即時儲存」模式，不綁在下方個人簡介
 * 的「儲存草稿／發布」按鈕上，避免一動全部重寫。
 */
export function AwardsEditor({ initialAwards }: { initialAwards: ProfileAward[] }) {
  const [rows, setRows] = useState<Row[]>(initialAwards);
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
      return next.map((r, i) => ({ ...r, sort_order: i }));
    });
  }

  function addNew() {
    const now = new Date().toISOString();
    setRows((prev) => [
      ...prev,
      {
        id: tempKey(),
        profile_id: PROFILE_ID,
        name: "",
        organizer: "",
        year: null,
        description: null,
        link_url: null,
        sort_order: prev.length,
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
      if (!row.name.trim()) throw new Error("請先填寫獎項名稱");
      if (!row.organizer.trim()) throw new Error("請先填寫主辦單位");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const payload = {
        profile_id: PROFILE_ID,
        name: row.name.trim(),
        organizer: row.organizer.trim(),
        year: row.year,
        description: row.description || null,
        link_url: row.link_url || null,
        sort_order: row.sort_order,
        is_visible: row.is_visible,
      };
      if (row._isNew) {
        const { data, error } = await supabase.from("profile_awards").insert(payload).select().single();
        if (error) throw error;
        setRows((prev) => prev.map((r) => (r.id === row.id ? { ...(data as ProfileAward) } : r)));
      } else {
        const { error } = await supabase.from("profile_awards").update(payload).eq("id", row.id);
        if (error) throw error;
      }
      setMessage({ type: "ok", text: `「${row.name}」已儲存。` });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("儲存獎項", e) });
    } finally {
      setSaving(null);
    }
  }

  async function deleteRow(row: Row) {
    setSaving(row.id);
    try {
      if (!row._isNew) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const supabase: any = createClient();
        const { error } = await supabase.from("profile_awards").delete().eq("id", row.id);
        if (error) throw error;
      }
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      setMessage({ type: "ok", text: `「${row.name}」已刪除。` });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("刪除獎項", e) });
    } finally {
      setSaving(null);
    }
  }

  return (
    <section className="space-y-3 rounded-xl border border-deep-blue/10 bg-white p-4">
      <h2 className="text-sm font-bold text-deep-blue">AWARDS／獲獎紀錄</h2>
      <p className="text-xs text-deep-blue/50">
        「顯示」關閉的獎項不會出現在前台，但資料仍保留。獲獎年份／說明／連結都可以留空。
      </p>
      {message && (
        <p className={`text-xs ${message.type === "ok" ? "text-green-700" : "text-red-600"}`}>{message.text}</p>
      )}
      <div className="space-y-2">
        {rows.map((row, i) => (
          <div key={row.id} className="space-y-2 rounded border border-deep-blue/10 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  className="text-xs text-deep-blue/50 disabled:opacity-20"
                  aria-label="上移"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={i === rows.length - 1}
                  onClick={() => move(i, 1)}
                  className="text-xs text-deep-blue/50 disabled:opacity-20"
                  aria-label="下移"
                >
                  ↓
                </button>
              </div>
              <input
                value={row.name}
                onChange={(e) => update(row.id, { name: e.target.value })}
                placeholder="獎項名稱，例如：短影音人氣獎 第一名"
                className="min-w-[160px] flex-1 rounded border border-deep-blue/20 px-2 py-1 text-sm"
              />
              <input
                value={row.organizer}
                onChange={(e) => update(row.id, { organizer: e.target.value })}
                placeholder="主辦單位，例如：LEXUS"
                className="w-32 rounded border border-deep-blue/20 px-2 py-1 text-sm"
              />
              <input
                type="number"
                value={row.year ?? ""}
                onChange={(e) => update(row.id, { year: e.target.value ? Number(e.target.value) : null })}
                placeholder="年份（選填）"
                className="w-24 rounded border border-deep-blue/20 px-2 py-1 text-sm"
              />
              <label className="flex items-center gap-1 text-xs text-deep-blue/60">
                <input
                  type="checkbox"
                  checked={row.is_visible}
                  onChange={(e) => update(row.id, { is_visible: e.target.checked })}
                />
                顯示
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                value={row.description ?? ""}
                onChange={(e) => update(row.id, { description: e.target.value || null })}
                placeholder="獎項說明（選填）"
                className="min-w-[200px] flex-1 rounded border border-deep-blue/20 px-2 py-1 text-sm"
              />
              <input
                value={row.link_url ?? ""}
                onChange={(e) => update(row.id, { link_url: e.target.value || null })}
                placeholder="相關連結（選填，https://...）"
                className="min-w-[200px] flex-1 rounded border border-deep-blue/20 px-2 py-1 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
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
        ＋新增獎項
      </button>
    </section>
  );
}
