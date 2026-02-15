"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  useDemoStore,
  updateBannerImage,
  updateProfileImage,
  updateProfile,
} from "@/lib/demoStore";

/**
 * Auto-resize + compress BEFORE saving to localStorage.
 * This avoids:
 * - blowing past localStorage limits
 * - slow page loads
 * - silent failures
 */
function resizeImageToDataUrl(
  file: File,
  opts: { maxW: number; maxH: number; quality?: number }
): Promise<string> {
  const { maxW, maxH, quality = 0.82 } = opts;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const img = new Image();

    reader.onerror = () => reject(new Error("Failed reading file"));
    reader.onload = () => {
      img.src = reader.result as string;
    };

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("No canvas context"));

      // Fit inside max box (keeps aspect ratio)
      let w = img.width;
      let h = img.height;

      const wRatio = maxW / w;
      const hRatio = maxH / h;
      const ratio = Math.min(wRatio, hRatio, 1); // never upscale

      w = Math.round(w * ratio);
      h = Math.round(h * ratio);

      canvas.width = w;
      canvas.height = h;

      // draw
      ctx.drawImage(img, 0, 0, w, h);

      // export as jpeg (smaller than png)
      const out = canvas.toDataURL("image/jpeg", quality);
      resolve(out);
    };

    img.onerror = () => reject(new Error("Invalid image"));
    reader.readAsDataURL(file);
  });
}

export default function EditProfilePage() {
  const demo = useDemoStore();

  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const profileInputRef = useRef<HTMLInputElement | null>(null);

  // Local draft fields (so typing doesn’t spam storage)
  const [name, setName] = useState(demo.profile.name);
  const [title, setTitle] = useState(demo.profile.title);
  const [city, setCity] = useState(demo.profile.city);
  const [state, setState] = useState(demo.profile.state);
  const [summary, setSummary] = useState(demo.profile.summary);

  const canSave = useMemo(() => {
    return (
      name.trim().length > 0 &&
      title.trim().length > 0 &&
      city.trim().length > 0 &&
      state.trim().length > 0
    );
  }, [name, title, city, state]);

  async function onPickBanner(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Banner: wide + compressed
    const dataUrl = await resizeImageToDataUrl(file, { maxW: 1400, maxH: 500, quality: 0.82 });
    updateBannerImage(dataUrl);

    // allow re-selecting same file later
    e.currentTarget.value = "";
  }

  async function onPickProfile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Profile: square-ish, smaller
    const dataUrl = await resizeImageToDataUrl(file, { maxW: 500, maxH: 500, quality: 0.82 });
    updateProfileImage(dataUrl);

    e.currentTarget.value = "";
  }

  function save() {
    if (!canSave) return;
    updateProfile({
      name: name.trim(),
      title: title.trim(),
      city: city.trim(),
      state: state.trim(),
      summary: summary.trim(),
    });
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-5xl px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="text-xl font-semibold">Edit Profile</div>
          <div className="flex items-center gap-2">
            <Link
              href="/profile"
              className="rounded-xl bg-white/10 px-4 py-2 text-sm ring-1 ring-white/10 hover:bg-white/15"
            >
              Back
            </Link>
            <button
              onClick={save}
              disabled={!canSave}
              className={[
                "rounded-xl px-4 py-2 text-sm font-semibold",
                canSave ? "bg-white text-black hover:bg-white/90" : "bg-white/10 text-white/40 ring-1 ring-white/10",
              ].join(" ")}
            >
              Save
            </button>
          </div>
        </div>

        {/* Banner Preview */}
        <div className="mt-6 rounded-3xl bg-white/5 ring-1 ring-white/10 overflow-hidden">
          <div className="relative h-40 w-full bg-white/5">
            {demo.profile.bannerImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={demo.profile.bannerImage}
                alt="Banner"
                className="h-full w-full object-cover opacity-95"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
                No banner yet
              </div>
            )}

            <div className="absolute right-4 top-4 flex gap-2">
              <button
                onClick={() => bannerInputRef.current?.click()}
                className="rounded-xl bg-black/50 px-3 py-2 text-xs ring-1 ring-white/10 hover:bg-black/60"
              >
                Upload Banner
              </button>
            </div>

            <input
              ref={bannerInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onPickBanner}
            />
          </div>

          {/* Profile photo */}
          <div className="flex items-end justify-between px-6 pb-6">
            <div className="mt-[-30px] flex items-end gap-4">
              <div className="h-24 w-24 overflow-hidden rounded-full bg-white/10 ring-2 ring-black">
                {demo.profile.profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={demo.profile.profileImage}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-zinc-400">
                    Photo
                  </div>
                )}
              </div>

              <div className="pb-2">
                <div className="text-lg font-semibold">{demo.profile.name || "Your Name"}</div>
                <div className="text-sm text-zinc-400">{demo.profile.title || "Your Title"}</div>
              </div>
            </div>

            <div className="pb-2">
              <button
                onClick={() => profileInputRef.current?.click()}
                className="rounded-xl bg-white/10 px-4 py-2 text-sm ring-1 ring-white/10 hover:bg-white/15"
              >
                Upload Profile Pic
              </button>
              <input
                ref={profileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPickProfile}
              />
            </div>
          </div>
        </div>

        {/* Fields */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
            <div className="text-sm font-semibold text-zinc-200">Name</div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full rounded-xl bg-black/40 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
              placeholder="Que Ewing"
            />
          </div>

          <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
            <div className="text-sm font-semibold text-zinc-200">Title</div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-2 w-full rounded-xl bg-black/40 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
              placeholder="Founder – Chief Marketing Officer"
            />
          </div>

          <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
            <div className="text-sm font-semibold text-zinc-200">City</div>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-2 w-full rounded-xl bg-black/40 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
              placeholder="Houston"
            />
          </div>

          <div className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
            <div className="text-sm font-semibold text-zinc-200">State</div>
            <input
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="mt-2 w-full rounded-xl bg-black/40 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
              placeholder="Texas"
            />
          </div>

          <div className="md:col-span-2 rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
            <div className="text-sm font-semibold text-zinc-200">Summary</div>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="mt-2 min-h-[110px] w-full rounded-xl bg-black/40 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
              placeholder="Add a short summary..."
            />
            <div className="mt-3 text-xs text-zinc-500">
              Uploads are auto-resized + compressed before saving (so the app stays fast and doesn’t break localStorage).
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}