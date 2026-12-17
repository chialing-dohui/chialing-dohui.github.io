"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { describeAdminError } from "@/lib/admin-error";
import { SITE_SETTINGS_ID } from "@/lib/site-settings-constants";
import type { SiteSettings } from "@/types/database";

function emptySettings(): SiteSettings {
  const now = new Date().toISOString();
  return {
    id: SITE_SETTINGS_ID,
    nav_courses_label: "2027 課程與講座",
    announcement_enabled: true,
    announcement_text: "",
    announcement_url: "",
    contact_tagline: "",
    contact_email: "",
    contact_instagram_url: "",
    contact_threads_url: "",
    ranking_display_count: 8,
    latest_display_count: 8,
    contact_intro_text: "",
    contact_tags: [],
    corporate_section_enabled: true,
    corporate_service_name: "企業內訓・團體工作坊・講座邀約",
    corporate_contact_email: "",
    corporate_button_text: "合作洽詢 →",
    status: "published",
    created_at: now,
    updated_at: now,
  };
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-deep-blue/70">{label}</span>
      {children}
    </label>
  );
}

const inputClass = "w-full rounded border border-deep-blue/20 px-3 py-2 text-sm";

export function SettingsEditor({ initialSettings }: { initialSettings: SiteSettings | null }) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings ?? emptySettings());
  const [tagsText, setTagsText] = useState(settings.contact_tags.join("、"));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function set<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(status: "draft" | "published") {
    setSaving(true);
    setMessage(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const supabase: any = createClient();
      const tags = tagsText
        .split(/[、,，]/)
        .map((t) => t.trim())
        .filter(Boolean);
      const payload = { ...settings, id: SITE_SETTINGS_ID, contact_tags: tags, status };
      const { error } = await supabase.from("site_settings").upsert(payload);
      if (error) throw error;
      setSettings((prev) => ({ ...prev, contact_tags: tags, status }));
      setMessage({ type: "ok", text: status === "published" ? "已發布。" : "草稿已儲存。" });
    } catch (e) {
      setMessage({ type: "error", text: describeAdminError("儲存網站設定", e) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center gap-2 text-xs">
        <span className="rounded-full bg-ice-blue px-2 py-0.5 font-bold text-deep-blue">
          {settings.status === "published" ? "已發布" : "草稿"}
        </span>
      </div>
      {message && (
        <p className={`text-xs ${message.type === "ok" ? "text-green-700" : "text-red-600"}`}>{message.text}</p>
      )}

      <section className="space-y-3 rounded border border-deep-blue/10 p-4">
        <h2 className="text-sm font-bold text-deep-blue">導覽列</h2>
        <Field label="「課程與講座」導覽項目文字（例如換年份時在這裡改，不需要改程式碼）">
          <input
            className={inputClass}
            value={settings.nav_courses_label}
            onChange={(e) => set("nav_courses_label", e.target.value)}
          />
        </Field>
      </section>

      <section className="space-y-3 rounded border border-deep-blue/10 p-4">
        <h2 className="text-sm font-bold text-deep-blue">課程招生公告（首頁最上方橫幅）</h2>
        <label className="flex items-center gap-2 text-xs text-deep-blue/60">
          <input
            type="checkbox"
            checked={settings.announcement_enabled}
            onChange={(e) => set("announcement_enabled", e.target.checked)}
          />
          顯示公告橫幅
        </label>
        <Field label="公告文字">
          <input
            className={inputClass}
            value={settings.announcement_text ?? ""}
            onChange={(e) => set("announcement_text", e.target.value)}
          />
        </Field>
        <Field label="公告連結網址">
          <input
            className={inputClass}
            value={settings.announcement_url ?? ""}
            onChange={(e) => set("announcement_url", e.target.value)}
          />
        </Field>
      </section>

      <section className="space-y-3 rounded border border-deep-blue/10 p-4">
        <h2 className="text-sm font-bold text-deep-blue">首頁展示數量</h2>
        <Field label="WORKS 顯示支數上限（桌機最多16支）">
          <input
            type="number"
            min={1}
            max={50}
            className={inputClass}
            value={settings.ranking_display_count}
            onChange={(e) => set("ranking_display_count", Number(e.target.value) || 1)}
          />
        </Field>
        <p className="font-mono text-[11px] text-deep-blue/40">
          原「LATEST WORKS」獨立區塊已併入上方 WORKS 區塊的「最新發布排序」，以下欄位目前未使用。
        </p>
        <Field label="（已停用）LATEST WORKS 顯示支數">
          <input
            type="number"
            min={1}
            max={50}
            className={inputClass}
            value={settings.latest_display_count}
            onChange={(e) => set("latest_display_count", Number(e.target.value) || 1)}
          />
        </Field>
      </section>

      <section className="space-y-3 rounded border border-deep-blue/10 p-4">
        <h2 className="text-sm font-bold text-deep-blue">合作洽詢（LET&apos;S WORK TOGETHER）</h2>
        <Field label="簡短標語">
          <input
            className={inputClass}
            value={settings.contact_tagline ?? ""}
            onChange={(e) => set("contact_tagline", e.target.value)}
          />
        </Field>
        <Field label="合作提示文案">
          <textarea
            className={inputClass}
            rows={2}
            value={settings.contact_intro_text ?? ""}
            onChange={(e) => set("contact_intro_text", e.target.value)}
          />
        </Field>
        <Field label="合作項目標籤（用頓號、逗號分隔）">
          <input className={inputClass} value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
        </Field>
        <Field label="Email">
          <input
            className={inputClass}
            value={settings.contact_email ?? ""}
            onChange={(e) => set("contact_email", e.target.value)}
          />
        </Field>
        <Field label="Instagram 網址">
          <input
            className={inputClass}
            value={settings.contact_instagram_url ?? ""}
            onChange={(e) => set("contact_instagram_url", e.target.value)}
          />
        </Field>
        <Field label="Threads 網址">
          <input
            className={inputClass}
            value={settings.contact_threads_url ?? ""}
            onChange={(e) => set("contact_threads_url", e.target.value)}
          />
        </Field>
      </section>

      <section className="space-y-3 rounded border border-deep-blue/10 p-4">
        <h2 className="text-sm font-bold text-deep-blue">企業講座與合作洽詢（COURSES &amp; WORKSHOPS 區塊下方）</h2>
        <label className="flex items-center gap-2 text-xs text-deep-blue/60">
          <input
            type="checkbox"
            checked={settings.corporate_section_enabled}
            onChange={(e) => set("corporate_section_enabled", e.target.checked)}
          />
          顯示企業講座區塊
        </label>
        <Field label="服務名稱">
          <input
            className={inputClass}
            value={settings.corporate_service_name ?? ""}
            onChange={(e) => set("corporate_service_name", e.target.value)}
          />
        </Field>
        <Field label="合作洽詢收件 Email（只用來產生郵件連結，不會顯示在前台）">
          <input
            className={inputClass}
            value={settings.corporate_contact_email ?? ""}
            onChange={(e) => set("corporate_contact_email", e.target.value)}
          />
        </Field>
        <Field label="按鈕文字">
          <input
            className={inputClass}
            value={settings.corporate_button_text ?? ""}
            onChange={(e) => set("corporate_button_text", e.target.value)}
          />
        </Field>
      </section>

      <div className="flex gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={() => handleSave("draft")}
          className="rounded-full border-2 border-deep-blue px-5 py-2 text-sm font-bold text-deep-blue disabled:opacity-50"
        >
          儲存草稿
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => handleSave("published")}
          className="rounded-full border-2 border-deep-blue bg-deep-blue px-5 py-2 text-sm font-bold text-white disabled:opacity-50"
        >
          正式發布
        </button>
      </div>
    </div>
  );
}
