import Link from "next/link";

const NAV_ITEMS = [
  { href: "/", label: "首頁" },
  { href: "/works/film_media", label: "影視娛樂" },
  { href: "/works/brand_commercial", label: "品牌商業" },
  { href: "/works/personal_life", label: "個人生活" },
  { href: "/works/public_affairs", label: "公共議題" },
  { href: "/about", label: "關於我" },
  { href: "/contact", label: "聯絡" },
];

/** Phase 2 功能性導覽列佔位元件，正式視覺樣式留待 Phase 3 處理。 */
export function Navbar() {
  return (
    <header className="border-b border-deep-blue/10 bg-mist-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
        <Link href="/" className="font-bold text-deep-blue">
          CHIALING+0
        </Link>
        <ul className="flex flex-wrap gap-1">
          {NAV_ITEMS.slice(1).map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="rounded-full px-3 py-1.5 text-deep-blue/60 transition hover:text-deep-blue"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
