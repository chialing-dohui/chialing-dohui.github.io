import type { Metadata } from "next";
import { ContactContent } from "@/components/contact/contact-content";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

const DESCRIPTION = "歡迎一切有趣及合理的合作。";

export const metadata: Metadata = {
  title: "聯絡",
  description: DESCRIPTION,
  alternates: { canonical: "/contact" },
  openGraph: { title: "聯絡｜張嘉玲", description: DESCRIPTION },
};

export default function ContactPage() {
  return (
    <>
      <ContactContent />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: "聯絡", path: "/contact" },
        ])}
      />
    </>
  );
}
