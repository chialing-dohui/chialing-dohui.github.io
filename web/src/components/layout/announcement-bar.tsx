const COURSE_URL = "https://dohuidiary.pocketsite.app/";

export function AnnouncementBar() {
  return (
    <a
      href={COURSE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-[32px] items-center justify-center bg-deep-blue px-3 py-1.5 text-center text-xs font-bold text-white transition hover:opacity-90 sm:min-h-[36px] sm:text-sm"
    >
      ✦ 2027短影音課程 北中南開課中! →
    </a>
  );
}
