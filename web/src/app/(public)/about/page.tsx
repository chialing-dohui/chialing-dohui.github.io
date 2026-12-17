import type { Metadata } from "next";
import { ChromeHeading } from "@/components/ui/chrome-heading";
import { RetroWindow } from "@/components/ui/retro-window";
import { SITE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "關於我",
  description: SITE.bio,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-5 py-16">
      <div className="space-y-1 text-center">
        <ChromeHeading as="h1" className="text-4xl">
          About Me
        </ChromeHeading>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-chrome-dark">{SITE.jobTitle}</p>
      </div>
      <RetroWindow title="about_me.txt">
        <p className="text-sm leading-relaxed text-deep-blue/80">{SITE.bio}</p>
      </RetroWindow>
    </div>
  );
}
