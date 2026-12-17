"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/works/film_media", label: "影視娛樂" },
  { href: "/works/brand_commercial", label: "品牌商業" },
  { href: "/works/personal_life", label: "個人生活" },
  { href: "/works/public_affairs", label: "公共議題" },
  { href: "/about", label: "關於我" },
  { href: "/contact", label: "聯絡" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b-2 border-deep-blue/90">
      <nav className="flex items-center justify-between gap-2 px-4 py-3 sm:px-8">
        <Link href="/" className="shrink-0" onClick={() => setOpen(false)}>
          <Image src="/images/titles/header-logo.png" alt="CHIALING+0" width={2071} height={416} priority className="h-6 w-auto sm:h-7" />
        </Link>

        <ul className="hidden flex-wrap gap-1 text-sm font-medium md:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="rounded-full px-3 py-1.5 text-deep-blue/70 transition hover:bg-ice-blue/50 hover:text-deep-blue"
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
          {NAV_ITEMS.map((item) => (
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
