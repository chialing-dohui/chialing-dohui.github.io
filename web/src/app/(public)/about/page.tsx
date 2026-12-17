import type { Metadata } from "next";
import { AboutContent } from "@/components/about/about-content";
import { SITE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "關於我",
  description: SITE.bio,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <AboutContent />;
}
