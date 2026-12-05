import Link from "next/link";
import type { Settings } from "@/lib/supabase";
import SectionHead from "./SectionHead";

export default function Registry({ s }: { s: Settings }) {
  return (
    <section id="gifts">
      <div className="max-w-5xl mx-auto px-4 py-10 md:py-16">
        <div data-aos="fade-up" className="bg-white rounded-3xl p-8 text-center">
          <SectionHead
            title={`Blessings for our little
            ${s.babyName}`}
          />

          <p className="text-sm text-slate-soft max-w-2xl mx-auto mb-6">
            If you&apos;d like to give a little something, here are some things
            that would be useful and meaningful to our growing family. But
            truly, your presence and prayers are more than enough!
          </p>
          <Link href="/gift-registry" className="btn">
            View Gift Registry
          </Link>
        </div>
      </div>
    </section>
  );
}
