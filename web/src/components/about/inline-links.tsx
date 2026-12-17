/**
 * 把文字裡 [連結文字](網址) 這種簡單語法轉成真正的超連結，其餘文字原樣顯示。
 * 用在個人簡介／目前職務文字，讓後台可以用純文字編輯超連結（不需要富文本編輯器），
 * 例如：「...以及 [《大誌》The Big Issue Taiwan](https://medium.com/thebigissue) 專欄作家。」
 */
const LINK_PATTERN = /\[([^\]]+)\]\(([^)]+)\)/g;

export function InlineLinkText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  LINK_PATTERN.lastIndex = 0;
  while ((match = LINK_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    const [, label, href] = match;
    parts.push(
      <a
        key={key++}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-deep-blue/40 underline-offset-2 hover:decoration-deep-blue"
      >
        {label}
      </a>
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));

  return <>{parts}</>;
}
