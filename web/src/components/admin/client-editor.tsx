"use client";

import Image from "next/image";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Client } from "@/types/database";

function tempKey() {
  return `tmp-${Math.random().toString(36).slice(2)}`;
}

function storagePathFromUrl(url: string | null): string | null {
  if (!url) return null;
  const marker = "/storage/v1/object/public/media/";
  const idx = url.indexOf(marker);
  return idx === -1 ? null : url.slice(idx + marker.length);
}

type Row = Client & { _isNew?: boolean };

export function ClientEditor({
  initialClients,
  workCount,
}: {
  initialClients: Client[];
  workCount: Record<string, number>;
}) {
  const [rows, setRows] = useState<Row[]>(initialClients);
  const [saving, setSaving] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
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
        name: "",
        logo_url: null,
        sort_order: prev.length + 1,
        show_on_homepage: true,
        created_at: now,
        updated_at: now,
        _isNew: true,
      },
    ]);
  }

  async function handleLogoUpload(row: Row, file: File) {
    setUploading(row.id);
    setMessage(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const ext = file.name.split(".").pop() ?? "png";
      const path = `clients/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("media").upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: publicUrlData } = supabase.storage.from("media").getPublicUrl(path);
      const oldPath = storagePathFromUrl(row.logo_url);
      update(row.id, { logo_url: publicUrlData.publicUrl });
      if (oldPath) await supabase.storage.from("media").remove([oldPath]);
      setMessage({ type: "ok", text: "圖片已上傳，記得按「儲存」才會真正套用。" });
    } catch (e) {
      setMessage({ type: "error", text: e instanceof Error ? e.message : "上傳失敗" });
    } finally {
      setUploading(null);
    }
  }

  async function handleLogoDelete(row: Row) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase: any = createClient();
    const path = storagePathFromUrl(row.logo_url);
    if (path) await supabase.storage.from("media").remove([path]);
    update(row.id, { logo_url: null });
  }

  async function saveRow(row: Row) {
    setSaving(row.id);
    setMessage(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      if (row._isNew) {
        if (!row.name.trim()) throw new Error("請先填寫業主名稱");
        const { data, error } = await supabase
          .from("clients")
          .insert({
            name: row.name.trim(),
            logo_url: row.logo_url,
            sort_order: row.sort_order,
            show_on_homepage: row.show_on_homepage,
          })
          .select()
          .single();
        if (error) throw error;
        setRows((prev) => prev.map((r) => (r.id === row.id ? { ...(data as Client) } : r)));
      } else {
        const { error } = await supabase
          .from("clients")
          .update({
            name: row.name,
            logo_url: row.logo_url,
            sort_order: row.sort_order,
            show_on_homepage: row.show_on_homepage,
          })
          .eq("id", row.id);
        if (error) throw error;
      }
      setMessage({ type: "ok", text: `「${row.name}」已儲存。` });
    } catch (e) {
      setMessage({ type: "error", text: e instanceof Error ? e.message : "儲存失敗" });
    } finally {
      setSaving(null);
    }
  }

  async function deleteRow(row: Row) {
    const ok = window.confirm(`確定要刪除業主「${row.name}」的管理設定嗎？（不會刪除已發布的作品本身）`);
    if (!ok) return;
    setSaving(row.id);
    try {
      if (!row._isNew) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const supabase: any = createClient();
        const { error } = await supabase.from("clients").delete().eq("id", row.id);
        if (error) throw error;
      }
      setRows((prev) => prev.filter((r) => r.id !== row.id));
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-deep-blue/50">
        作品數量依已發布作品的「合作業主」欄位自動計算，無法手動修改；沒有上傳Logo時前台會用名稱首字當備援。
      </p>
      {message && (
        <p className={`text-xs ${message.type === "ok" ? "text-green-700" : "text-red-600"}`}>{message.text}</p>
      )}
      <div className="space-y-2">
        {rows.map((row, i) => (
          <div key={row.id} className="flex flex-wrap items-center gap-3 rounded border border-deep-blue/10 p-3">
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

            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-deep-blue/30 bg-white font-bold text-deep-blue">
              {row.logo_url ? (
                <Image src={row.logo_url} alt={row.name} fill className="object-contain p-1" />
              ) : (
                row.name.slice(0, 1) || "?"
              )}
            </div>
            <div className="flex flex-col gap-1 text-xs">
              <label className="cursor-pointer text-deep-blue underline">
                {uploading === row.id ? "上傳中..." : "上傳／更換"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading === row.id}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleLogoUpload(row, file);
                  }}
                />
              </label>
              {row.logo_url && (
                <button type="button" onClick={() => handleLogoDelete(row)} className="text-left text-red-600">
                  刪除圖片
                </button>
              )}
            </div>

            <input
              value={row.name}
              onChange={(e) => update(row.id, { name: e.target.value })}
              placeholder="業主名稱"
              className="w-36 rounded border border-deep-blue/20 px-2 py-1 text-sm"
            />
            <label className="flex items-center gap-1 text-xs text-deep-blue/60">
              <input
                type="checkbox"
                checked={row.show_on_homepage}
                onChange={(e) => update(row.id, { show_on_homepage: e.target.checked })}
              />
              首頁顯示
            </label>
            <span className="text-xs text-deep-blue/40">{workCount[row.name] ?? 0} 支已發布作品</span>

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
        ＋新增業主
      </button>
    </div>
  );
}
