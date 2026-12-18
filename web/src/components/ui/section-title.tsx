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
  // 2026-12-18：六組標題圖片換成您提供的正式版（design-reference/ 六張 240px
  // 高透明背景 PNG，英文深藍粗斜體＋中文副標＝英文高度75%，同一批次匯出，
  // 彼此的「畫布高度／實際字高」比例一致）。這批新圖統一用 naturalHeight:240
  // （等於圖片本身的 height），讓 ratio 算出來剛好是1，跟舊有13組標題用的
  // 149px字高／12px邊距（173畫布）系統殊途同歸——都對應到同一個
  // CAP_HEIGHT_DESKTOP/MOBILE目標尺寸，確保六組新標題「英文字高互相一致、
  // 中文字高互相一致」，也跟同頁面其他未更換的標題視覺大小不衝突。
  worksHome: {
    src: "/images/titles/title-works-home.png",
    width: 1539,
    height: 240,
    naturalHeight: 240,
    text: "WORKS 作品集",
  },
  industry: {
    src: "/images/titles/title-industry.png",
    width: 3239,
    height: 240,
    naturalHeight: 240,
    text: "INDUSTRY SECTORS 服務產業",
  },
  content: {
    src: "/images/titles/title-content.png",
    width: 2840,
    height: 240,
    naturalHeight: 240,
    text: "CONTENT TYPES 內容類型",
  },
  client: {
    src: "/images/titles/title-client.png",
    width: 2445,
    height: 240,
    naturalHeight: 240,
    text: "OUR CLIENTS 合作客戶",
  },
  works: { src: "/images/titles/title-works.png", width: 1327, height: 173, text: "ALL WORKS" },
  latest: { src: "/images/titles/title-latest.png", width: 1698, height: 173, text: "LATEST WORKS" },
  featured: { src: "/images/titles/title-featured.png", width: 2313, height: 216, text: "FEATURED PROJECTS" },
  special: { src: "/images/titles/title-special.png", width: 2075, height: 216, text: "SPECIAL PROJECTS" },
  courses: {
    src: "/images/titles/title-courses.png",
    width: 3905,
    height: 240,
    naturalHeight: 240,
    text: "COURSES & WORKSHOPS 課程與講座",
  },
  about: {
    src: "/images/titles/title-about.png",
    width: 1994,
    height: 240,
    naturalHeight: 240,
    text: "ABOUT ME 關於我",
  },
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
  const naturalHeight = "naturalHeight" in asset ? asset.naturalHeight : BASE_NATURAL_HEIGHT;
  const mobileH = Math.round((asset.height / naturalHeight) * CAP_HEIGHT_MOBILE);
  const desktopH = Math.round((asset.height / naturalHeight) * CAP_HEIGHT_DESKTOP);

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
