import type { Metadata } from "next";
import { ChromeHeading } from "@/components/ui/chrome-heading";
import { SITE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "聯絡",
  description: "歡迎一切有趣及合理的合作。",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-5 py-16 text-center">
      <ChromeHeading as="h1" className="text-4xl">
        Let&apos;s Work Together.
      </ChromeHeading>
      <p className="text-sm text-deep-blue/60">歡迎一切有趣及合理的合作</p>
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        <a
          className="underline-offset-4 hover:underline"
          href={`mailto:${SITE.email}`}
        >
          {SITE.email}
        </a>
        <a
          className="underline-offset-4 hover:underline"
          href={SITE.instagram}
          target="_blank"
          rel="noopener noreferrer"
        >
          @dohui_diary (Instagram)
        </a>
        <a
          className="underline-offset-4 hover:underline"
          href={SITE.threads}
          target="_blank"
          rel="noopener noreferrer"
        >
          @dohui_diary (Threads)
        </a>
      </div>
    </div>
  );
}
