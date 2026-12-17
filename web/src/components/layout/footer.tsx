import { ChromeHeading } from "@/components/ui/chrome-heading";
import { SITE } from "@/lib/seo";

export function Footer() {
  return (
    <footer className="relative mt-20 overflow-hidden border-t border-deep-blue/10 bg-deep-blue/5">
      <div className="absolute inset-0 bg-grid-faint bg-grid opacity-40" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl space-y-4 px-5 py-14 text-center">
        <ChromeHeading as="h2" className="text-2xl sm:text-3xl">
          Let&apos;s Work Together.
        </ChromeHeading>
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
        <p className="pt-6 font-mono text-[11px] text-deep-blue/30">
          © {new Date().getFullYear()} {SITE.personName} Chialing Chang
        </p>
      </div>
    </footer>
  );
}
