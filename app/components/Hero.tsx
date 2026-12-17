"use client";
import { useCountdown } from "@/lib/useCountdown";
import { type Settings, assetUrl } from "@/lib/supabase";
export default function Hero({ s }: { s: Settings }) {
  const cd = useCountdown(s.eventDate);
  // Expects "Saturday, February 6, 2027" and "LASA BBQ - Arca South"
  const [weekday, ...date] = s.eventDateText.split(", ");
  const [venue, area] = s.ceremonyVenue.split(" - ");
  const time = s.eventTime.replace(/\s*(PHT|Philippine time)$/i, "");
  const details = [
    [weekday, date.join(", ")],
    [time, ""],
    [venue, area],
  ];

  return (
    <header className="pt-24 md:pt-32 pb-16 px-4 max-w-5xl mx-auto text-center">
      <h1
        data-aos="fade-up"
        data-aos-delay="50"
        className="heading text-5xl sm:text-7xl mb-4">
        {s.babyName}
      </h1>
      <p data-aos="fade-up" className="text-lg sm:text-xl text-slate-soft mb-2">
        Dedication &amp; Half Birthday
      </p>

      <div data-aos="zoom-in" data-aos-delay="120" className="w-[65%] mx-auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={assetUrl(s.heroPhoto)}
          alt={`Photo of ${s.babyName}`}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="my-4">
        <h4 className="text-2xl font-semibold">You&rsquo;re invited</h4>
      </div>
      <div
        data-aos="fade-up"
        data-aos-delay="160"
        className="mx-auto my-8 grid max-w-2xl grid-cols-1 divide-y divide-[#A9C9C9] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {details.map(([main, sub]) => (
          <div key={main} className="flex flex-col justify-center px-4 py-4">
            <p className="text-2xl font-semibold text-[#075E73]">{main}</p>
            {sub && <p className="text-base text-[#4A6066]">{sub}</p>}
          </div>
        ))}
      </div>
      <div
        data-aos="fade-up"
        data-aos-delay="200"
        className="mx-auto mb-8 max-w-md">
        <p className="heading text-[64px] leading-none text-[#075E73] tabular-nums sm:text-[80px]">
          {cd[0]}
        </p>
        <p className="mb-5 text-md text-[#075E73] sm:text-[32px]">
          {Number(cd[0]) === 1 ? "day" : "days"}
        </p>
        <div className="grid grid-cols-3 rounded-3xl bg-white px-4 py-6">
          {["hours", "minutes", "seconds"].map((l, i) => (
            <div key={l}>
              <span className="heading block mb text-[30px] md:text-[32px] tabular-nums text-[#007A99]">
                {String(cd[i + 1]).padStart(2, "0")}
              </span>
              <span className="text-md md:text-2xl text-[#4A6066]">{l}</span>
            </div>
          ))}
        </div>
      </div>
      <a href="#rsvp" data-aos="fade-up" data-aos-delay="240" className="btn">
        RSVP now
      </a>
    </header>
  );
}
