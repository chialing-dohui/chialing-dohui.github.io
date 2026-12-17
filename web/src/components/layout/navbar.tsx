"use client";

import Link from "next/link";
import { useState } from "react";
import { ChromeHeading } from "@/components/ui/chrome-heading";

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
    <header className="sticky top-0 z-40 border-b border-deep-blue/10 bg-mist-white/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-5 py-3">
        <Link href="/" className="shrink-0" onClick={() => setOpen(false)}>
          <ChromeHeading as="span" className="text-lg tracking-widest">
            CHIALING+0
          </ChromeHeading>
        </Link>

        <ul className="hidden flex-wrap gap-1 text-sm md:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="rounded-full px-3 py-1.5 text-deep-blue/60 transition hover:bg-ice-blue/40 hover:text-deep-blue"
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
          className="flex h-8 w-8 flex-col items-center justify-center gap-1 rounded-md border border-deep-blue/15 md:hidden"
        >
          <span className="h-px w-4 bg-deep-blue" />
          <span className="h-px w-4 bg-deep-blue" />
          <span className="h-px w-4 bg-deep-blue" />
        </button>
      </nav>

      {open && (
        <ul className="flex flex-col border-t border-deep-blue/10 bg-mist-white px-5 py-2 text-sm md:hidden">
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
