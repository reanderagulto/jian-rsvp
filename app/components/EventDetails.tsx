import SectionHead from "./SectionHead";
import type { Settings } from "@/lib/supabase";
import EventMap, { resolveMapLink } from "./EventMap";

export default function EventDetails({ s }: { s: Settings }) {
  const details = {
    title: `Dedication Ceremony Details`,
    time: s.eventTime,
    venue: s.ceremonyVenue,
    address: s.ceremonyAddress,
    borderClass: "border-t-gold-accent",
  };
  const { title, time, venue, address, borderClass } = details;
  const mapHref =
    resolveMapLink(s.mapLink) ??
    (venue || address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue ?? ""} ${address ?? ""}`.trim())}`
      : null);

  return (
    <section id="details" className="bg-white">
      <div className="max-w-5xl mx-auto px-4 py-16">
        <SectionHead title="Event details" />
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div
            key={title}
            data-aos="fade-right"
            className={`bg-powder-light/80 rounded-3xl p-8 border-t-4 ${borderClass}`}>
            <h3 className="heading text-2xl mb-3">{title}</h3>
            <div className="mb-5 border-b-2 pb-3">
              <h4 className="font-semibold text-sm">Time</h4>
              <p className="text-sm font-semibold">{time}</p>
            </div>
            <div className="mb-5 border-b-2 pb-3">
              <h4 className="font-semibold text-sm">Venue</h4>
              <p className="text-sm font-semibold mt-2">{venue}</p>
              {address &&
                (mapHref ? (
                  <a
                    href={mapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-slate-soft underline decoration-powder-blue underline-offset-2 hover:text-deep-blue hover:decoration-deep-blue transition inline-block mt-0.5"
                  >
                    {address}
                  </a>
                ) : (
                  <p className="text-sm text-slate-soft">{address}</p>
                ))}
            </div>
            {s.dressCode && (
              <div className="mb-5 border-b-2 pb-3">
                <h4 className="font-semibold text-sm">Dress code</h4>
                <p className="text-sm text-slate-soft mt-1">{s.dressCode}</p>
              </div>
            )}

            <div className="">
              <h4 className="font-semibold text-sm">RSVP deadline</h4>
              <p className="text-sm text-slate-soft mt-1">
                Please confirm by {s.rsvpDeadline}.
              </p>
            </div>
          </div>
          <div data-aos="fade-left" data-aos-delay="120" className="h-full">
            <EventMap
              iframe={s.googleMapIframe}
              mapLink={s.mapLink}
              query={`${s.ceremonyVenue} ${s.ceremonyAddress}`}
              title={`Map to ${s.ceremonyVenue}`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
