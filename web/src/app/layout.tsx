import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE, SITE_URL, buildSiteJsonLdGraph } from "@/lib/seo";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const TITLE = `${SITE.personName}+0 | ${SITE.jobTitle}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s | ${SITE.personName}+0` },
  description: SITE.description,
  keywords: [...SITE.keywords],
  authors: [{ name: SITE.personName }],
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
  icons: { icon: "/favicon.png" },
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: TITLE,
    description: SITE.description,
    url: SITE_URL,
    siteName: SITE.siteName,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `${SITE.personName} — 短影音編導 Portfolio` }],
    locale: "zh_TW",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.personName}+0 | 短影音編導`,
    description: SITE.description,
    images: ["/og.jpg"],
  },
};

export const viewport = {
  themeColor: "#182569",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased text-deep-blue`}
        style={{
          backgroundImage: "url(/design/background-texture.webp)",
          backgroundRepeat: "repeat",
          backgroundSize: "480px auto",
          backgroundAttachment: "fixed",
        }}
      >
        {children}
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildSiteJsonLdGraph()) }}
        />
      </body>
    </html>
  );
}
