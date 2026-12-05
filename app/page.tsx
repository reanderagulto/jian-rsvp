"use client";
import { useCallback, useEffect, useState } from "react";
import {
  supabase,
  galleryUrl,
  type GalleryImage,
  type Msg,
  type Settings,
} from "@/lib/supabase";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import EventDetails from "./components/EventDetails";
import Gallery from "./components/Gallery";
import RsvpSection from "./components/RsvpSection";
import Registry from "./components/Registry";
import Guestbook from "./components/Guestbook";
import Footer from "./components/Footer";

export default function Home() {
  const [s, setS] = useState<Settings>({});
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [a, c, d] = await Promise.all([
        supabase.from("settings").select("data").eq("id", 1).single(),
        supabase
          .from("messages")
          .select("*")
          .eq("status", "approved")
          .order("created_at", { ascending: false }),
        supabase.from("gallery_images").select("*").order("position"),
      ]);
      if (a.data) setS(a.data.data);
      setMsgs(c.data ?? []);
      setImages((d.data ?? []).map((g) => ({ ...g, url: galleryUrl(g.path) })));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <main
        role="status"
        aria-label="Loading celebration details"
        className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <div className="p-8 sm:p-10 flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/loading.gif"
            alt="Loading"
            className="w-24 h-24 object-contain mb-4"
          />
        </div>
      </main>
    );
  }

  return (
    <>
      <Navbar s={s} hasGallery={images.length > 0} />
      <Hero s={s} />
      <EventDetails s={s} />
      <Gallery images={images} s={s} />
      <RsvpSection />
      <Registry s={s} />
      <Guestbook msgs={msgs} s={s} />
      <Footer s={s} />
    </>
  );
}
