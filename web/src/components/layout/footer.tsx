"use client";

import { SITE } from "@/lib/seo";
import { useLiveData } from "@/lib/live-data-context";

/** 合作聯絡區塊——與其他區塊同一套深藍／郵票齒孔視覺語言；聯絡資訊來自 site_settings，後台可直接編輯。 */
export function Footer() {
  const { bundle } = useLiveData();
  const settings = bundle.settings;
  const tagline = settings?.contact_tagline ?? "歡迎一切有趣及合理的合作";
  const email = settings?.contact_email ?? SITE.email;
  const instagram = settings?.contact_instagram_url ?? SITE.instagram;
  const threads = settings?.contact_threads_url ?? SITE.threads;

  return (
    <footer id="contact" className="scroll-mt-24 border-t-2 border-deep-blue/90 bg-ice-blue/20">
      <div className="mx-auto max-w-6xl space-y-4 px-5 py-14 text-center">
        <p className="text-sm text-deep-blue/60">{tagline}</p>
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-deep-blue/70">
          {email && (
            <a className="underline-offset-4 hover:text-deep-blue hover:underline" href={`mailto:${email}`}>
              {email}
            </a>
          )}
          {instagram && (
            <a
              className="underline-offset-4 hover:text-deep-blue hover:underline"
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              @dohui_diary (Instagram)
            </a>
          )}
          {threads && (
            <a
              className="underline-offset-4 hover:text-deep-blue hover:underline"
              href={threads}
              target="_blank"
              rel="noopener noreferrer"
            >
              @dohui_diary (Threads)
            </a>
          )}
        </div>
        <p className="pt-6 font-mono text-[11px] text-deep-blue/40">
          © {new Date().getFullYear()} {SITE.personName} Chialing Chang
        </p>
      </div>
    </footer>
  );
}
