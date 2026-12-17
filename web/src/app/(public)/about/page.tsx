import type { Metadata } from "next";
import { RetroWindow } from "@/components/ui/retro-window";
import { SectionTitle } from "@/components/ui/section-title";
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
        <SectionTitle as="h1" text="ABOUT ME" className="text-4xl" />
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-deep-blue/60">{SITE.jobTitle}</p>
      </div>
      <RetroWindow title="about_me.txt">
        <p className="text-sm leading-relaxed text-deep-blue/80">{SITE.bio}</p>
      </RetroWindow>
    </div>
  );
}
