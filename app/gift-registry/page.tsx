"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CATEGORIES,
  parseBankQrCodes,
  supabase,
  type Item,
  type Settings,
} from "@/lib/supabase";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SectionHead from "../components/SectionHead";
import GiftModal from "../components/GiftModal";

const DEFAULT_ITEM_IMAGE = "/images/registry-placeholder.svg";

export default function GiftRegistryPage() {
  const [s, setS] = useState<Settings>({});
  const [items, setItems] = useState<Item[]>([]);
  const [hasGallery, setHasGallery] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState("All");
  const [giftItem, setGiftItem] = useState<Item | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const [settingsRes, itemsRes, galleryRes] = await Promise.all([
      supabase.from("settings").select("data").eq("id", 1).single(),
      supabase.from("wishlist_items").select("*").order("created_at"),
      supabase.from("gallery_images").select("id").limit(1),
    ]);
    if (settingsRes.data) setS(settingsRes.data.data);
    setItems(itemsRes.data ?? []);
    setHasGallery((galleryRes.data?.length ?? 0) > 0);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const shown = cat === "All" ? items : items.filter((i) => i.category === cat);
  const qrCodes = parseBankQrCodes(s.bankQrCodes);

  function copyAccountNumber() {
    if (!s.accountNumber) return;
    navigator.clipboard.writeText(s.accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <Navbar s={s} hasGallery={hasGallery} />
      <main className="min-h-screen pt-24 md:pt-32 pb-16 px-4 max-w-5xl mx-auto">
        <div
          data-aos="fade-up"
          className="bg-white rounded-3xl p-8 text-center mb-8">
          <SectionHead title="Our Wishlist" />
          <Link
            href="/"
            className="text-xs font-semibold text-deep-blue hover:text-gold-accent hover:underline">
            &larr; Back to invitation
          </Link>
        </div>

        <div className="gift-registry">
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {["All", ...CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border border-powder-blue transition ${
                  cat === c
                    ? "bg-deep-blue text-white"
                    : "bg-white/80 text-slate-soft hover:bg-powder-light"
                }`}>
                {c}
              </button>
            ))}
          </div>

          {loading ? (
            <div
              role="status"
              aria-label="Loading gift registry"
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              <span className="sr-only">Loading gift registry…</span>
              {Array.from({ length: 6 }, (_, idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="bg-white rounded-3xl overflow-hidden flex flex-col animate-pulse">
                  <div className="w-full h-44 bg-powder-light" />
                  <div className="p-6 flex-1">
                    <div className="h-6 w-3/4 rounded-full bg-powder-blue/50" />
                    <div className="space-y-2 my-3">
                      <div className="h-3 w-full rounded-full bg-powder-light" />
                      <div className="h-3 w-5/6 rounded-full bg-powder-light" />
                    </div>
                    <div className="flex justify-between mb-2">
                      <div className="h-3.5 w-20 rounded-full bg-powder-light" />
                      <div className="h-3.5 w-24 rounded-full bg-gold-light" />
                    </div>
                    <div className="h-2 w-full rounded-full bg-powder-light" />
                  </div>
                  <div className="p-6 pt-0">
                    <div className="h-11 w-full rounded-full bg-powder-blue/50" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {shown.map((i, idx) => {
                const imageUrl = i.image_url?.includes(
                  "/storage/v1/object/public/site-assets/registry/",
                )
                  ? i.image_url
                  : DEFAULT_ITEM_IMAGE;

                return (
                  <div
                    key={i.id}
                    data-aos="fade-up"
                    data-aos-delay={(idx % 3) * 80}
                    className="bg-white rounded-3xl overflow-hidden flex flex-col group">
                    {i.shop_link && (
                      <a
                        href={i.shop_link}
                        target="_blank"
                        className="w-full h-44 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageUrl}
                          alt={i.name}
                          className="h-44 w-full object-cover transition-all duration-300 ease-in-out group-hover:scale-110"
                        />
                      </a>
                    )}

                    <div className="p-6 flex-1">
                      <h3 className="heading text-xl">{i.name}</h3>
                      <p className="text-xs text-slate-soft my-2">
                        {i.description}
                      </p>
                      <div className="flex justify-between     text-xs font-semibold mb-2">
                        {i.shop_link && (
                          <a href={i.shop_link} target="_blank">
                            Link to Shop
                          </a>
                        )}
                      </div>
                      <div className="h-2 rounded-full bg-powder-light overflow-hidden">
                        <div
                          className="h-full bg-gold-accent"
                          style={{
                            width: `${Math.min(100, (i.covered / i.needed) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div className="p-6 pt-0">
                      {i.covered >= i.needed ? (
                        <button
                          type="button"
                          disabled
                          className="btn-soft w-full py-3 rounded-full">
                          All covered. Thank you!
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setGiftItem(i)}
                          className="btn w-full">
                          I&apos;d like to give this
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {!shown.length && (
                <p className="col-span-full text-center text-sm text-slate-soft py-8">
                  No items in this category yet.
                </p>
              )}
            </div>
          )}

          <details
            data-aos="fade-up"
            className="glass rounded-3xl p-6 max-w-2xl mx-auto text-center">
            <summary className="heading text-xl cursor-pointer">
              Optional monetary gift
            </summary>
            {(s.bankName || s.accountName || s.accountNumber) && (
              <div className="text-xs mt-3 space-y-1">
                {s.bankName && (
                  <p>
                    <b>Bank / wallet:</b> {s.bankName}
                  </p>
                )}
                {s.accountName && (
                  <p>
                    <b>Account name:</b> {s.accountName}
                  </p>
                )}
                {s.accountNumber && (
                  <p>
                    <b>Account #:</b> {s.accountNumber}{" "}
                    <button
                      type="button"
                      className="text-gold-accent underline"
                      onClick={copyAccountNumber}>
                      {copied ? "Copied!" : "Copy"}
                    </button>
                  </p>
                )}
              </div>
            )}
            {qrCodes.length > 0 && (
              <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-4">
                {qrCodes.map((url, idx) => (
                  <div
                    key={url}
                    className="w-full sm:w-[90%] h-[450px] max-w-[450px] md:h-[550px] rounded-2xl border border-powder-blue bg-white p-2 overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Bank QR code ${idx + 1}`}
                      className="w-full h-full object-fill"
                    />
                  </div>
                ))}
              </div>
            )}
          </details>

          {giftItem && (
            <GiftModal
              item={giftItem}
              onClose={() => setGiftItem(null)}
              onReserved={load}
              babyName={s.babyName ?? ""}
            />
          )}
        </div>
      </main>
      <Footer s={s} />
    </>
  );
}
