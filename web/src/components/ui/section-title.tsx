import type { ElementType } from "react";
import Image from "next/image";

/**
 * 全站固定英文大標題——統一使用 design-reference/assets/titles/ 提供的透明背景
 * PNG（深藍 #101F6C 粗斜體），不再用網頁字體模擬或自行繪製。
 *
 * FEATURED PROJECTS／SPECIAL PROJECTS 的原始圖檔比其他標題多了小寫字母的
 * 下伸部分（descender），單純把所有圖片縮放到同一個「圖片高度」會讓這兩個
 * 標題的「大寫字高」看起來比其他標題小。改成依「圖片原始像素」做同一個縮放
 * 倍率（而不是縮放到同一個 box 高度），大寫字高就會跟其他標題一致，只是
 * 外框高一點點——對應您的規格「各大標題視覺上的大寫字高應一致，而非強制圖片
 * 高度完全一致」。
 */
const TITLE_ASSETS = {
  ranking: { src: "/images/titles/title-ranking.png", width: 1814, height: 173, text: "REELS RANKING" },
  // 2026-12-17：首頁 REELS RANKING 區塊更名為 WORKS（與 /works 頁的「ALL WORKS」
  // 是不同素材），裁切流程比照其他標題——先依 alpha 通道量到純文字墨色範圍，
  // 縮放到跟其他標題一致的149px大寫字高，再補回12px透明邊距，總高173px。
  worksHome: { src: "/images/titles/title-works-home.png", width: 853, height: 173, text: "WORKS" },
  industry: { src: "/images/titles/title-industry.png", width: 2518, height: 173, text: "BROWSE BY INDUSTRY" },
  // 2026-12-17（v4）：第三版設計檔（title-content-v3.png）量測後，「BROWSE BY」
  // 的實際筆畫寬度跟 industry／client 兩張既有圖仍有約5%差距（即使筆畫高度調到
  // 一致），代表字母間距/字距本身不是同一套。依您指示的備案方案：「BROWSE BY」
  // 直接從 title-industry.png 原始像素裁切沿用（逐像素相同，保證一致），
  // 「CONTENT」才取自 v3 設計檔，依比例縮放拼接在後面，兩段之間的字距比照
  // industry／client 原本「BROWSE BY」與下一個字之間的間距。
  content: { src: "/images/titles/title-content.png", width: 2341, height: 173, text: "BROWSE BY CONTENT" },
  client: { src: "/images/titles/title-client.png", width: 2177, height: 173, text: "BROWSE BY CLIENT" },
  works: { src: "/images/titles/title-works.png", width: 1327, height: 173, text: "ALL WORKS" },
  latest: { src: "/images/titles/title-latest.png", width: 1698, height: 173, text: "LATEST WORKS" },
  featured: { src: "/images/titles/title-featured.png", width: 2313, height: 216, text: "FEATURED PROJECTS" },
  special: { src: "/images/titles/title-special.png", width: 2075, height: 216, text: "SPECIAL PROJECTS" },
  courses: { src: "/images/titles/title-courses.png", width: 2274, height: 173, text: "COURSES & WORKSHOPS" },
  about: { src: "/images/titles/title-about.png", width: 1217, height: 173, text: "ABOUT ME" },
  contact: { src: "/images/titles/title-contact.png", width: 2546, height: 173, text: "LET'S WORK TOGETHER" },
} as const;

export type TitleKey = keyof typeof TITLE_ASSETS;

/** 173px 原始高度對應的「桌機／手機可見大寫字高」縮放目標。 */
const CAP_HEIGHT_DESKTOP = 32;
const CAP_HEIGHT_MOBILE = 22;
const BASE_NATURAL_HEIGHT = 173;

export function SectionTitle({
  as: Tag = "h2",
  titleKey,
  className = "",
  priority = false,
}: {
  as?: ElementType;
  titleKey: TitleKey;
  className?: string;
  priority?: boolean;
}) {
  const asset = TITLE_ASSETS[titleKey];
  const mobileH = Math.round((asset.height / BASE_NATURAL_HEIGHT) * CAP_HEIGHT_MOBILE);
  const desktopH = Math.round((asset.height / BASE_NATURAL_HEIGHT) * CAP_HEIGHT_DESKTOP);

  return (
    <Tag className={className}>
      <Image
        src={asset.src}
        alt={asset.text}
        width={asset.width}
        height={asset.height}
        priority={priority}
        className="title-img mx-auto object-contain"
        style={{ ["--th-mobile" as string]: `${mobileH}px`, ["--th-desktop" as string]: `${desktopH}px` }}
        sizes="(max-width: 640px) 50vw, 400px"
      />
    </Tag>
  );
}
