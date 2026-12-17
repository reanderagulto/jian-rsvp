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

export function resolveMapLink(link?: string) {
  const raw = link?.trim() ?? "";
  if (!raw) return null;
  const hasScheme = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(raw);
  const candidate = hasScheme ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Ignore invalid URL
  }
  return null;
}

export default function EventMap({
  iframe,
  mapLink,
  query,
  title,
}: {
  iframe?: string;
  mapLink?: string;
  query: string;
  title: string;
}) {
  const src = resolveMapSrc(iframe, query);
  const href = resolveMapLink(mapLink);

  return (
    <div className="relative bg-white rounded-3xl overflow-hidden border-t-4 border-t-deep-blue min-h-[320px] h-full">
      <iframe
        title={title}
        src={src}
        className={`w-full h-full min-h-[320px] border-0 ${href ? "pointer-events-none" : ""}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${title} in Google Maps`}
          className="absolute inset-0 z-10 flex items-end justify-end p-3 group"
        >
          <span className="px-3 py-1.5 rounded-full bg-white/95 text-deep-blue text-xs font-semibold shadow-soft border border-powder-blue transition group-hover:bg-deep-blue group-hover:text-white">
            Open in Google Maps ↗
          </span>
        </a>
      )}
    </div>
  );
}
