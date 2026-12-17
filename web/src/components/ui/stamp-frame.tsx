import type { ReactNode } from "react";

/**
 * 白色郵票齒孔畫布——包住整個頁面內容，讓外層的 background-texture.webp
 * 從四邊的齒孔縫隙透出來（見 globals.css 的 .stamp-edge）。
 */
export function StampFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative mx-auto w-full lg:w-[74%] lg:max-w-[1500px] ${className}`}>
      <div className="stamp-edge border border-deep-blue/25 bg-white shadow-[0_20px_60px_-20px_rgba(10,20,60,0.45)]">
        {children}
      </div>
    </div>
  );
}

/**
 * 小尺寸郵票齒孔卡片——用在產業分類／內容類型索引格。背景色、邊框色、hover
 * 陰影色一律由呼叫端透過 className 指定（每套分類系統各自的識別色），這裡
 * 只提供共用的郵票齒孔外框與位移動畫。
 */
export function StampCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`stamp-edge transition hover:-translate-y-0.5 ${className}`}
      style={{ ["--notch" as string]: "6px", ["--pitch" as string]: "16px" }}
    >
      {children}
    </div>
  );
}
