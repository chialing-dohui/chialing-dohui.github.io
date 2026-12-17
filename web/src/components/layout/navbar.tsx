"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLiveData } from "@/lib/live-data-context";

/**
 * 2026-12-18：導覽列從「影視娛樂／品牌商業／個人生活／公共議題／關於我／聯絡」
 * 六個項目，改成「作品集／{課程與講座}／關於我／聯絡」四個項目，分類瀏覽改成
 * 只透過首頁 BROWSE BY INDUSTRY／CONTENT／CLIENT 區塊進入，導覽列本身不再重複。
 * 前三項都是首頁區塊錨點（從任何內頁點擊都會先導回首頁，再捲動到對應區塊，
 * 靠每個區塊自己的 scroll-mt 類別，加上全站 scroll-behavior: smooth，避免被
 * 固定導覽列擋住標題），「聯絡」維持原本的獨立頁面連結。
 */
const NAV_ITEMS = [
  { href: "/#ranking", label: "作品集" },
  { href: "/#courses-workshops", label: null }, // label 由後台 nav_courses_label 設定，見下方 useLiveData
  { href: "/#about", label: "關於我" },
  { href: "/contact", label: "聯絡" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { bundle } = useLiveData();
  const coursesLabel = bundle.settings?.nav_courses_label || "2027 課程與講座";

  const items = NAV_ITEMS.map((item) => ({ ...item, label: item.label ?? coursesLabel }));

  return (
    <header className="border-b-2 border-deep-blue/90">
      <nav className="flex items-center justify-between gap-2 px-4 py-3 sm:px-8">
        <Link href="/" className="shrink-0" onClick={() => setOpen(false)}>
          <Image src="/images/titles/header-logo.png" alt="CHIALING+0" width={2071} height={416} priority className="h-6 w-auto sm:h-7" />
        </Link>

        <ul className="hidden flex-wrap gap-2 text-sm font-medium md:flex">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="rounded-full px-4 py-1.5 text-deep-blue/70 transition hover:bg-ice-blue/50 hover:text-deep-blue"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="開啟選單"
          className="flex h-8 w-8 flex-col items-center justify-center gap-1 rounded-md border border-deep-blue/30 md:hidden"
        >
          <span className="h-px w-4 bg-deep-blue" />
          <span className="h-px w-4 bg-deep-blue" />
          <span className="h-px w-4 bg-deep-blue" />
        </button>
      </nav>

      {open && (
        <ul className="flex flex-col border-t border-deep-blue/20 bg-ice-blue/20 px-5 py-2 text-sm md:hidden">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-md px-2 py-2 text-deep-blue/70 hover:bg-ice-blue/40"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
