import type { ElementType } from "react";
import Image from "next/image";

/**
 * 全站固定英文大標題——統一樣式，依指令完全移除銀色金屬漸層／立體陰影。
 *
 * 正式規格是「透明背景標題圖片」，但目前 design-reference/assets/ 只提供了
 * CHIALING+0 品牌字標（brand-wordmark.png），沒有提供其餘大標題
 * （REELS RANKING／BROWSE BY INDUSTRY／…）的圖片素材。
 * 在您補充這些圖片之前，先用「深藍色、粗體、斜體」的網頁字體樣式頂著，
 * 視覺方向（顏色、斜體、粗體）跟 BROWSE BY INDUSTRY 一致，之後只要把
 * `imageSrc` 補上真實圖檔路徑，就會自動改用圖片，不需要再改版面。
 */
export function SectionTitle({
  as: Tag = "h2",
  text,
  imageSrc,
  imageWidth = 420,
  imageHeight = 80,
  className = "",
}: {
  as?: ElementType;
  text: string;
  imageSrc?: string;
  imageWidth?: number;
  imageHeight?: number;
  className?: string;
}) {
  if (imageSrc) {
    return (
      <Tag className={className}>
        <Image src={imageSrc} alt={text} width={imageWidth} height={imageHeight} className="h-auto w-auto max-w-full" />
      </Tag>
    );
  }

  return (
    <Tag
      className={`font-black italic uppercase tracking-tight text-deep-blue ${className}`}
    >
      {text}
    </Tag>
  );
}
