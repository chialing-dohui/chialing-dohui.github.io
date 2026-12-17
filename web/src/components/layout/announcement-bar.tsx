"use client";

import { useLiveData } from "@/lib/live-data-context";

/** 課程招生公告——文字／連結／是否顯示都來自 site_settings，後台可直接編輯，即時生效。 */
export function AnnouncementBar() {
  const { bundle } = useLiveData();
  const settings = bundle.settings;
  if (!settings || !settings.announcement_enabled || !settings.announcement_text) return null;

  return (
    <a
      href={settings.announcement_url ?? "#"}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-[32px] items-center justify-center bg-deep-blue px-3 py-1.5 text-center text-xs font-bold text-white transition hover:opacity-90 sm:min-h-[36px] sm:text-sm"
    >
      {settings.announcement_text}
    </a>
  );
}
