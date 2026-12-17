/** 共用的 JSON-LD script 標籤，避免每個頁面重複寫 dangerouslySetInnerHTML。 */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
