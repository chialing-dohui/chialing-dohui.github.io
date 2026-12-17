import type { Work } from "@/types/database";

/**
 * 網站 SEO／結構化資料的單一事實來源。
 *
 * 這裡的真實資料（姓名、email、簡介、社群帳號、品牌關鍵字）全部沿用原本
 * https://chialing-dohui.github.io/ 網站 <head> 內既有的 meta 標籤與
 * application/ld+json（見 backup/original-site-2026-12-17/index.html），
 * 不是重新編造的內容。
 *
 * SITE_URL 暫時沿用原網站網域——這個 CMS 還沒有自己的正式網域／部署，
 * 等未來正式上線到新網址時，再改用 NEXT_PUBLIC_SITE_URL 環境變數覆蓋。
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://chialing-dohui.github.io";

export const SITE = {
  personName: "張嘉玲",
  personAlternateNames: ["張嘉玲+0", "dohui_diary", "Chialing Chang"],
  jobTitle: "Creative Strategist / Storyteller",
  email: "chialing@pluszeroplanet.tw",
  instagram: "https://www.instagram.com/dohui_diary/",
  threads: "https://www.threads.com/@dohui_diary",
  siteName: "張嘉玲 Portfolio",
  bio: "先理解觀眾，再想內容。把社群趨勢變成流量，進而把流量串接商業目標。短影音不是創造需求，而是放大原本就存在的東西。我的工作，是找到它值得被注意的地方，讓更多人看見、記住它，最後產生行動。",
  description:
    "張嘉玲（dohui_diary）— Creative Strategist / Storyteller。擅長從 audience insight 出發，以短影音、社群文化與視覺敘事作為核心，轉化為具有高互動、高 retention 與高分享性的內容。合作品牌：CHARGESPOT、郭書瑤、夜市王、大嘻哈時代 2、吳沛憶、HeavenReaven 等。",
  keywords: [
    "Creative Strategist",
    "Storyteller",
    "Content Strategy",
    "Short-form Content",
    "Audience Insight",
    "Social Behavior Analysis",
    "Narrative Design",
    "Creative Direction",
    "Content Growth",
    "Social Trend Analysis",
    "短影音編導",
    "視覺敘事",
    "社群企劃",
    "內容策略",
    "觀眾洞察",
    "社群行為分析",
    "創意策略",
    "內容成長",
    "Dance Cover",
    "翻跳",
    "Instagram Reels",
    "張嘉玲",
    "dohui_diary",
  ],
} as const;

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const PROFILE_ID = `${SITE_URL}/#profile`;
const ORG_ID = `${SITE_URL}/#organization`;

/**
 * 公司名稱沿用個人簡介文案裡既有、已經公開使用的真實名稱（見
 * supabase/migrations/0005_profile_schema.sql 的種子資料「加個零文化傳播
 * 有限公司創辦人」一句），不是另外編造的登記資料。
 */
export function buildOrganizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: "加個零文化傳播有限公司",
    url: SITE_URL,
    founder: { "@id": PERSON_ID },
    sameAs: [SITE.instagram, SITE.threads],
  };
}

export function buildPersonJsonLd() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: SITE.personName,
    alternateName: SITE.personAlternateNames,
    jobTitle: SITE.jobTitle,
    description: SITE.bio,
    url: SITE_URL,
    email: SITE.email,
    sameAs: [SITE.instagram, SITE.threads],
    worksFor: { "@id": ORG_ID },
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE.siteName,
    inLanguage: "zh-Hant",
    description: `${SITE.personName}（dohui_diary）— ${SITE.jobTitle} 作品集`,
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
  };
}

export function buildProfilePageJsonLd() {
  return {
    "@type": "ProfilePage",
    "@id": PROFILE_ID,
    url: SITE_URL,
    mainEntity: { "@id": PERSON_ID },
  };
}

/** Root layout 注入的靜態 @graph（Person + Organization + WebSite + ProfilePage）。 */
export function buildSiteJsonLdGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [buildPersonJsonLd(), buildOrganizationJsonLd(), buildWebsiteJsonLd(), buildProfilePageJsonLd()],
  };
}

/**
 * 頁面導覽階層結構化資料——只用網址路徑本身已經代表的真實階層關係
 * （例如「首頁 > 全部作品 > 產業分類名稱」），不捏造內容。
 */
export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function workToVideoObject(work: Work, position?: number) {
  const item: Record<string, unknown> = {
    "@type": "VideoObject",
    name: work.title,
    description: work.summary ?? undefined,
    uploadDate: work.published_at ?? undefined,
    contentUrl: work.instagram_url ?? work.youtube_url ?? work.other_url ?? undefined,
    thumbnailUrl: work.cover_image_url ? absoluteUrl(work.cover_image_url) : absoluteUrl("/og.jpg"),
    creator: { "@id": PERSON_ID },
  };
  if (work.client_name) {
    item.publisher = { "@type": "Organization", name: work.client_name };
  }
  if (position === undefined) return item;
  return { "@type": "ListItem", position, item };
}

/** 首頁排行榜用的 ItemList／VideoObject 結構化資料（依目前真實已發佈作品動態產生）。 */
export function buildWorkItemListJsonLd(works: Work[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${SITE.personName}近期短影音作品`,
    description: `${SITE.personName}近期合作的品牌短影音與社群內容作品`,
    itemListElement: works.map((w, i) => workToVideoObject(w, i + 1)),
  };
}

/** 單一作品詳情頁用的 VideoObject 結構化資料。 */
export function buildWorkVideoJsonLd(work: Work) {
  return { "@context": "https://schema.org", ...workToVideoObject(work) };
}
