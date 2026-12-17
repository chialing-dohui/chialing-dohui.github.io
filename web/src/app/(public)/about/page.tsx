import type { Metadata } from "next";
import { AboutContent } from "@/components/about/about-content";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE, buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "關於我",
  description: SITE.bio,
  alternates: { canonical: "/about" },
  openGraph: { title: `關於我｜${SITE.personName}`, description: SITE.bio },
};

export default function AboutPage() {
  return (
    <>
      <AboutContent />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "關於我", path: "/about" },
        ])}
      />
    </>
  );
}
