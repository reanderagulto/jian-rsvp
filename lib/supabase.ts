import { createBrowserClient } from "@supabase/ssr";
export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);
export type Settings = Record<string, string>;
export type Item = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  price_range: string | null;
  shop_link: string | null;
  needed: number;
  covered: number;
  image_url: string | null;
};
export type Claim = {
  id: string;
  item_id: string;
  guest_name: string;
  contact: string;
  qty: number;
  note: string | null;
  created_at: string;
};
export type Rsvp = {
  id: string;
  name: string;
  contact: string;
  attending: boolean;
  headcount: number;
  companions: string[];
  notes: string | null;
  created_at: string;
};
export type Msg = {
  id: string;
  sender: string;
  body: string;
  status: "pending" | "approved";
  created_at: string;
};
export const CATEGORIES = [
  "Baby Essentials",
  "Feeding",
  "Bath & Nursery",
  "Toys & Books",
];
export type GalleryImage = {
  id: string;
  path: string;
  position: number;
  url: string;
};
export type Run = (
  p: PromiseLike<{ error: { message: string } | null }>,
  ok?: string,
) => Promise<boolean>;
export const galleryUrl = (path: string) =>
  supabase.storage.from("gallery").getPublicUrl(path).data.publicUrl;

export const assetUrl = (path?: string | null) =>
  path
    ? supabase.storage.from("site-assets").getPublicUrl(path).data.publicUrl
    : undefined;

export function parseBankQrCodes(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.filter((u): u is string => typeof u === "string" && u.length > 0);
  }
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((u): u is string => typeof u === "string" && u.length > 0)
      : [];
  } catch {
    return [];
  }
}

export function getSiteAssetPath(url?: string | null): string | null {
  if (!url) return null;
  const marker = "/storage/v1/object/public/site-assets/";
  const idx = url.indexOf(marker);
  if (idx < 0) return null;
  return url.slice(idx + marker.length).split("?")[0];
}
