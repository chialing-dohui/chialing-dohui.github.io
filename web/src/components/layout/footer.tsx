import { SectionTitle } from "@/components/ui/section-title";
import { SITE } from "@/lib/seo";

/** 合作聯絡區塊——與其他區塊同一套深藍／郵票齒孔視覺語言，不使用獨立灰白金屬風格。 */
export function Footer() {
  return (
    <footer id="contact" className="scroll-mt-24 border-t-2 border-deep-blue/90 bg-ice-blue/20">
      <div className="mx-auto max-w-6xl space-y-4 px-5 py-14 text-center">
        <SectionTitle as="h2" text="LET'S WORK TOGETHER" className="text-2xl sm:text-3xl" />
        <p className="text-sm text-deep-blue/60">歡迎一切有趣及合理的合作</p>
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-deep-blue/70">
          <a className="underline-offset-4 hover:text-deep-blue hover:underline" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
          <a
            className="underline-offset-4 hover:text-deep-blue hover:underline"
            href={SITE.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            @dohui_diary (Instagram)
          </a>
          <a
            className="underline-offset-4 hover:text-deep-blue hover:underline"
            href={SITE.threads}
            target="_blank"
            rel="noopener noreferrer"
          >
            @dohui_diary (Threads)
          </a>
        </div>
        <p className="pt-6 font-mono text-[11px] text-deep-blue/40">
          © {new Date().getFullYear()} {SITE.personName} Chialing Chang
        </p>
      </div>
    </footer>
  );
}
