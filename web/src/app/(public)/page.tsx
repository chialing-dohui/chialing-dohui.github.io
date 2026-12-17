import type { Metadata } from "next";
import { HomeContent } from "@/components/home/home-content";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * 首頁資料來源是 (public)/layout.tsx 的 <LiveDataProvider>（整個前台共用一份
 * 即時資料種子），實際畫面邏輯都在 <HomeContent>（Client Component，讀取
 * useLiveData()）。
 */
export default function HomePage() {
  return <HomeContent />;
}
