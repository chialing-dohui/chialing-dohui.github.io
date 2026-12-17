import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE, SITE_URL, absoluteUrl, buildSiteJsonLdGraph } from "@/lib/seo";
import { Analytics } from "@/components/analytics/analytics";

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

const TITLE = "CHIALING+0｜短影音作品集";

/**
 * 圖示檔名加上 ?v= 版本號，確保換新 favicon（移除舊的人物插畫圖示）後，
 * 瀏覽器不會繼續沿用舊版快取——網址變了，瀏覽器才會重新抓取。
 * 下次再換圖示時，把這個數字往上加即可。
 */
const ICON_VERSION = "2";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s | ${SITE.personName}+0` },
  description: SITE.description,
  keywords: [...SITE.keywords],
  authors: [{ name: SITE.personName }],
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
  icons: {
    icon: [
      { url: `/icons/icon-16.png?v=${ICON_VERSION}`, sizes: "16x16", type: "image/png" },
      { url: `/icons/icon-32.png?v=${ICON_VERSION}`, sizes: "32x32", type: "image/png" },
      { url: `/icons/icon-48.png?v=${ICON_VERSION}`, sizes: "48x48", type: "image/png" },
      { url: `/icons/icon-192.png?v=${ICON_VERSION}`, sizes: "192x192", type: "image/png" },
      { url: `/icons/icon-512.png?v=${ICON_VERSION}`, sizes: "512x512", type: "image/png" },
      { url: `/favicon.ico?v=${ICON_VERSION}`, sizes: "any" },
    ],
    apple: [{ url: `/icons/apple-touch-icon.png?v=${ICON_VERSION}`, sizes: "180x180", type: "image/png" }],
  },
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: TITLE,
    description: SITE.description,
    url: SITE_URL,
    siteName: SITE.siteName,
    images: [
      { url: absoluteUrl("/og-v2.jpg"), width: 1200, height: 630, alt: `${SITE.personName} — 短影音編導 Portfolio` },
    ],
    locale: "zh_TW",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.personName}+0 | 短影音編導`,
    description: SITE.description,
    images: [absoluteUrl("/og-v2.jpg")],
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
        <Analytics />
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildSiteJsonLdGraph()) }}
        />
      </body>
    </html>
  );
}
