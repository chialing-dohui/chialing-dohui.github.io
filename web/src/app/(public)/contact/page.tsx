import { ChromeHeading } from "@/components/ui/chrome-heading";

/** 聯絡頁——內容沿用現有網站的真實聯絡方式（PROJECT_PLAN.md 第13.3節）。 */
export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-5 py-10 text-center">
      <ChromeHeading as="h1" className="text-3xl">
        Let&apos;s Work Together.
      </ChromeHeading>
      <p className="text-sm text-deep-blue/60">歡迎一切有趣及合理的合作</p>
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        <a className="underline" href="mailto:chialing@pluszeroplanet.tw">
          chialing@pluszeroplanet.tw
        </a>
        <a
          className="underline"
          href="https://www.instagram.com/dohui_diary/"
          target="_blank"
          rel="noopener noreferrer"
        >
          @dohui_diary (Instagram)
        </a>
        <a
          className="underline"
          href="https://www.threads.com/@dohui_diary"
          target="_blank"
          rel="noopener noreferrer"
        >
          @dohui_diary (Threads)
        </a>
      </div>
    </div>
  );
}
