function resolveMapSrc(iframe?: string, query?: string) {
  const raw = iframe?.trim() ?? "";
  if (raw) {
    const match = raw.match(/<iframe[^>]*\bsrc=["']([^"']+)["']/i);
    const candidate = (match ? match[1] : raw).trim();
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.toString();
      }
    } catch {
      // Fall back to query-based embed URL when input is not a valid URL
    }
  }
  return `https://www.google.com/maps?q=${encodeURIComponent(query ?? "")}&output=embed`;
}

export default function EventMap({
  iframe,
  query,
  title,
}: {
  iframe?: string;
  query: string;
  title: string;
}) {
  const src = resolveMapSrc(iframe, query);
  return (
    <div className="bg-white rounded-3xl overflow-hidden border-t-4 border-t-deep-blue min-h-[320px] h-full">
      <iframe
        title={title}
        src={src}
        className="w-full h-full min-h-[320px] border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  );
}
