"use client";
import { Fragment, useState } from "react";
import {
  getSiteAssetPath,
  parseBankQrCodes,
  supabase,
  type Run,
  type Settings,
} from "@/lib/supabase";
import ImageUploadField from "./ImageUploadField";

const FIELDS: [string, string][] = [
  ["babyName", "Baby name"],
  ["parents", "Parents"],
  ["eventDateText", "Event date (display text)"],
  ["eventDate", "Countdown date/time (YYYY-MM-DDTHH:MM:SS)"],
  ["eventTime", "Event time"],
  ["ceremonyVenue", "Ceremony venue"],
  ["ceremonyAddress", "Ceremony address"],
  ["dressCode", "Dress code"],
  ["rsvpDeadline", "RSVP deadline"],
  ["bankName", "Bank / wallet (optional)"],
  ["accountName", "Account name (optional)"],
  ["accountNumber", "Account number (optional)"],
];

export default function SettingsTab({
  s,
  setS,
  run,
}: {
  s: Settings;
  setS: (s: Settings) => void;
  run: Run;
}) {
  const [uploadingQr, setUploadingQr] = useState(false);
  const [qrError, setQrError] = useState("");
  const qrCodes = parseBankQrCodes(s.bankQrCodes);

  async function saveQrCodes(nextUrls: string[], msg: string) {
    const next = { ...s, bankQrCodes: JSON.stringify(nextUrls) };
    setS(next);
    return run(
      supabase.from("settings").update({ data: next }).eq("id", 1),
      msg,
    );
  }

  async function uploadQrCodes(files: FileList | null) {
    if (!files?.length) return;
    setQrError("");
    const selected = Array.from(files);

    for (const file of selected) {
      if (!file.type.startsWith("image/")) {
        setQrError("Please choose image files only.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setQrError("Each QR image must be 5 MB or smaller.");
        return;
      }
    }

    setUploadingQr(true);
    const uploadedPaths: string[] = [];
    const newUrls: string[] = [];

    for (const file of selected) {
      const path = `bank-qr/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}-${file.name.replace(/[^\w.-]/g, "_")}`;
      const upload = await supabase.storage
        .from("site-assets")
        .upload(path, file);
      if (upload.error) {
        setQrError(upload.error.message);
        if (uploadedPaths.length) {
          await supabase.storage.from("site-assets").remove(uploadedPaths);
        }
        setUploadingQr(false);
        return;
      }
      uploadedPaths.push(path);
      newUrls.push(
        supabase.storage.from("site-assets").getPublicUrl(path).data.publicUrl,
      );
    }

    const saved = await saveQrCodes(
      [...qrCodes, ...newUrls],
      `Uploaded ${newUrls.length} QR code(s)`,
    );
    if (!saved && uploadedPaths.length) {
      await supabase.storage.from("site-assets").remove(uploadedPaths);
    }
    setUploadingQr(false);
  }

  async function removeQrCode(url: string) {
    if (!confirm("Remove this bank QR code?")) return;
    const nextUrls = qrCodes.filter((u) => u !== url);
    const saved = await saveQrCodes(nextUrls, "QR code removed");
    if (!saved) return;
    const path = getSiteAssetPath(url);
    if (path) {
      await supabase.storage.from("site-assets").remove([path]);
    }
  }

  return (
    <div className="max-w-3xl">
      <ImageUploadField
        title="Hero image"
        help="JPG, PNG or WebP, up to 5 MB. A portrait photo works best."
        folder="hero"
        settingKey="heroPhoto"
        shape="portrait"
        accept="image/png,image/jpeg,image/webp"
        fallback="https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=400"
        s={s}
        setS={setS}
        run={run}
      />
      <ImageUploadField
        title="Favicon / site icon"
        help="Square PNG, ICO, SVG or WebP, up to 1 MB (at least 64×64 px). Shows in the browser tab."
        folder="favicon"
        settingKey="favicon"
        shape="icon"
        accept="image/png,image/x-icon,image/vnd.microsoft.icon,image/svg+xml,image/webp"
        maxMB={1}
        s={s}
        setS={setS}
        run={run}
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(
            supabase.from("settings").update({ data: s }).eq("id", 1),
            "Changes saved",
          );
        }}>
        {FIELDS.map(([k, l]) => (
          <Fragment key={k}>
            <div className="mb-5">
              <label className="label">{l}</label>
              <input
                value={s[k] ?? ""}
                onChange={(e) => setS({ ...s, [k]: e.target.value })}
                className="input"
              />
            </div>
            {k === "ceremonyAddress" && (
              <>
                <div className="mb-5">
                  <label className="label" htmlFor="mapLink">
                    Map Link
                  </label>
                  <input
                    id="mapLink"
                    type="text"
                    value={s.mapLink ?? ""}
                    onChange={(e) => setS({ ...s, mapLink: e.target.value })}
                    placeholder="https://maps.app.goo.gl/... or https://www.google.com/maps/..."
                    className="input"
                  />
                  <p className="text-xs text-slate-soft mt-1">
                    Optional. Opens Google Maps when guests click the map.
                  </p>
                </div>
                <div className="mb-5">
                  <label className="label" htmlFor="googleMapIframe">
                    Google Maps location iframe
                  </label>
                  <textarea
                    id="googleMapIframe"
                    rows={3}
                    value={s.googleMapIframe ?? ""}
                    onChange={(e) =>
                      setS({ ...s, googleMapIframe: e.target.value })
                    }
                    placeholder="Paste Google Maps <iframe> embed code or embed URL (e.g. https://www.google.com/maps/embed?pb=...)"
                    className="input"
                  />
                  <p className="text-xs text-slate-soft mt-1">
                    Optional. Leave blank to automatically map the ceremony
                    venue and address.
                  </p>
                </div>
              </>
            )}
          </Fragment>
        ))}
        <div className="mb-5 p-5 rounded-2xl border border-powder-blue bg-white space-y-4">
          <div>
            <label className="label">Bank account QR codes (optional)</label>
            <p className="text-xs text-slate-soft">
              Upload one or more QR code images (PNG, JPG or WebP, up to 5 MB
              each) to show on the Gift Registry page.
            </p>
          </div>
          <label className="btn cursor-pointer w-fit">
            {uploadingQr ? "Uploading…" : "Upload QR code(s)"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              hidden
              disabled={uploadingQr}
              onChange={(e) => {
                uploadQrCodes(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
          {qrError && (
            <p role="alert" className="text-xs text-red-600">
              {qrError}
            </p>
          )}
          {qrCodes.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 pt-2">
              {qrCodes.map((url, idx) => (
                <div
                  key={url}
                  className="w-full sm:w-44 rounded-2xl border border-powder-blue bg-powder-light/40 p-3 flex flex-col items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Bank QR code ${idx + 1}`}
                    className="w-36 h-36 object-contain rounded-xl bg-white p-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeQrCode(url)}
                    className="btn-danger w-full">
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <button className="btn w-fit">Save changes</button>
      </form>
    </div>
  );
}
