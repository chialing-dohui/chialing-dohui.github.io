"use client";

import Link from "next/link";
import { useLiveData } from "@/lib/live-data-context";
import { trackEvent } from "@/lib/analytics";

/** 獨立「聯絡」頁內容——Client Component，讀取即時的 site_settings，後台改完文案/聯絡方式訪客重新整理即可看到。 */
export function ContactContent() {
  const { bundle } = useLiveData();
  const settings = bundle.settings;
  if (!settings) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-5 py-16 text-center">
      <Link href="/works" className="inline-block font-mono text-xs font-bold text-deep-blue hover:underline">
        ← 返回作品集
      </Link>
      {settings.contact_tagline && <p className="text-sm text-deep-blue/60">{settings.contact_tagline}</p>}
      {settings.contact_intro_text && (
        <p className="mx-auto max-w-md text-sm text-deep-blue/80">{settings.contact_intro_text}</p>
      )}

      {settings.contact_tags.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {settings.contact_tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-deep-blue/30 bg-ice-blue/40 px-3 py-1 text-xs font-medium text-deep-blue/80"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        {settings.contact_email && (
          <a
            className="rounded-full border-2 border-deep-blue bg-deep-blue px-5 py-2 font-bold text-white underline-offset-4 transition hover:opacity-90"
            href={`mailto:${settings.contact_email}`}
            onClick={() => trackEvent("contact_inquiry_click", { source: "contact_page", method: "email" })}
          >
            {settings.contact_email}
          </a>
        )}
        {settings.contact_instagram_url && (
          <a
            className="underline-offset-4 hover:underline"
            href={settings.contact_instagram_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("social_link_click", { platform: "instagram", source: "contact_page" })}
          >
            @dohui_diary (Instagram)
          </a>
        )}
        {settings.contact_threads_url && (
          <a
            className="underline-offset-4 hover:underline"
            href={settings.contact_threads_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("social_link_click", { platform: "threads", source: "contact_page" })}
          >
            @dohui_diary (Threads)
          </a>
        )}
      </div>
    </div>
  );
}
