"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const FIELD_OPTIONS = [
  "Oil & Gas",
  "Energy",
  "Tech",
  "Healthcare",
  "Finance",
  "Sales",
  "Marketing",
  "Operations",
  "HR",
  "Product",
  "Design",
  "Education",
  "Construction",
  "Real Estate",
];

export default function OnboardingPage() {
  const router = useRouter();

  // Basic profile
  const [name, setName] = useState("Que Ewing");
  const [title, setTitle] = useState("Founder – Chief Marketing Officer");
  const [city, setCity] = useState("Houston");
  const [stateUS, setStateUS] = useState("Texas");

  // Verification + signal privacy
  const [isVerified, setIsVerified] = useState(true);
  const [signalPrivacy, setSignalPrivacy] = useState<"public" | "private">("public");

  // Primary fields (max 3)
  const [fields, setFields] = useState<string[]>(["Oil & Gas", "Energy", "Tech"]);
  const fieldsRemaining = 3 - fields.length;

  // Network (auto-calculated; demo-only buttons)
  const [connectionsCount, setConnectionsCount] = useState(8200);
  const [followersCount, setFollowersCount] = useState(4300);
  const networkSize = useMemo(
    () => connectionsCount + followersCount,
    [connectionsCount, followersCount]
  );

  // Images (local preview only)
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  function onPickProfile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setProfilePreview(url);
  }

  function onPickBanner(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setBannerPreview(url);
  }

  function toggleField(field: string) {
    setFields((prev) => {
      const exists = prev.includes(field);
      if (exists) return prev.filter((f) => f !== field);
      if (prev.length >= 3) return prev; // max 3
      return [...prev, field];
    });
  }

  function goNext() {
    // Demo: pass to /profile as URL params so you can “present” without DB
    const params = new URLSearchParams();
    params.set("name", name);
    params.set("title", title);
    params.set("city", city);
    params.set("state", stateUS);
    params.set("verified", String(isVerified));
    params.set("privacy", signalPrivacy);
    params.set("net", String(networkSize));
    params.set("fields", fields.join("|"));

    // We cannot pass blob URLs reliably across refresh; keep images local for now
    router.push(`/profile?${params.toString()}`);
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Create your profile</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Demo onboarding (no storage yet). This is just to present the flow and UI.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl bg-zinc-950/40 p-6 ring-1 ring-white/10">
          {/* Banner */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Banner photo</div>
              <label className="cursor-pointer rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold ring-1 ring-white/10 hover:bg-white/15">
                Upload banner
                <input type="file" accept="image/*" className="hidden" onChange={onPickBanner} />
              </label>
            </div>

            <div className="mt-3 overflow-hidden rounded-2xl ring-1 ring-zinc-800">
              <div className="relative h-36 w-full bg-gradient-to-r from-zinc-900 to-zinc-800">
                {bannerPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={bannerPreview}
                    alt="Banner preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-zinc-500">
                    Banner preview
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Profile row */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {/* Profile pic */}
              <div className="relative">
                <div className="h-16 w-16 overflow-hidden rounded-2xl bg-zinc-900 ring-1 ring-zinc-800">
                  {profilePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profilePreview}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-zinc-500">
                      Pic
                    </div>
                  )}
                </div>

                {isVerified && (
                  <div className="absolute -bottom-2 -right-2 rounded-full bg-emerald-500 px-2 py-1 text-[10px] font-bold text-black">
                    VERIFIED
                  </div>
                )}
              </div>

              <div>
                <div className="text-lg font-semibold leading-tight">{name || "Your name"}</div>
                <div className="text-sm text-zinc-400">{title || "Your title"}</div>
                <div className="text-xs text-zinc-500">
                  {city || "City"}, {stateUS || "State"}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="cursor-pointer rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold ring-1 ring-white/10 hover:bg-white/15">
                Upload profile pic
                <input type="file" accept="image/*" className="hidden" onChange={onPickProfile} />
              </label>

              <button
                type="button"
                className={`rounded-xl px-3 py-2 text-xs font-semibold ring-1 ${
                  isVerified
                    ? "bg-emerald-500 text-black ring-emerald-500"
                    : "bg-white/10 text-white ring-white/10 hover:bg-white/15"
                }`}
                onClick={() => setIsVerified((v) => !v)}
              >
                {isVerified ? "Verified: ON" : "Verified: OFF"}
              </button>

              <button
                type="button"
                className={`rounded-xl px-3 py-2 text-xs font-semibold ring-1 ${
                  signalPrivacy === "public"
                    ? "bg-white text-black ring-white"
                    : "bg-white/10 text-white ring-white/10 hover:bg-white/15"
                }`}
                onClick={() => setSignalPrivacy("public")}
              >
                Signal: Public
              </button>

              <button
                type="button"
                className={`rounded-xl px-3 py-2 text-xs font-semibold ring-1 ${
                  signalPrivacy === "private"
                    ? "bg-white text-black ring-white"
                    : "bg-white/10 text-white ring-white/10 hover:bg-white/15"
                }`}
                onClick={() => setSignalPrivacy("private")}
              >
                Signal: Private
              </button>
            </div>
          </div>

          {/* Inputs */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm text-zinc-300">Name</label>
              <input
                className="rounded-xl bg-zinc-950 px-4 py-3 outline-none ring-1 ring-zinc-800 focus:ring-2 focus:ring-white/30"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm text-zinc-300">Title</label>
              <input
                className="rounded-xl bg-zinc-950 px-4 py-3 outline-none ring-1 ring-zinc-800 focus:ring-2 focus:ring-white/30"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Your title"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm text-zinc-300">City</label>
              <input
                className="rounded-xl bg-zinc-950 px-4 py-3 outline-none ring-1 ring-zinc-800 focus:ring-2 focus:ring-white/30"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Houston"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm text-zinc-300">State</label>
              <input
                className="rounded-xl bg-zinc-950 px-4 py-3 outline-none ring-1 ring-zinc-800 focus:ring-2 focus:ring-white/30"
                value={stateUS}
                onChange={(e) => setStateUS(e.target.value)}
                placeholder="Texas"
              />
            </div>

            {/* Network auto-calc */}
            <div className="sm:col-span-2 grid gap-2">
              <label className="text-sm text-zinc-300">Network (auto-calculated)</label>

              <div className="grid gap-3 rounded-2xl bg-zinc-950/60 p-4 ring-1 ring-zinc-800">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-zinc-400">Connections</div>
                    <div className="text-lg font-semibold">
                      {connectionsCount.toLocaleString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold ring-1 ring-white/10"
                      onClick={() => setConnectionsCount((n) => Math.max(0, n - 1))}
                    >
                      −
                    </button>
                    <button
                      type="button"
                      className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-black"
                      onClick={() => setConnectionsCount((n) => n + 1)}
                    >
                      + Add connect
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-zinc-400">Followers</div>
                    <div className="text-lg font-semibold">{followersCount.toLocaleString()}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold ring-1 ring-white/10"
                      onClick={() => setFollowersCount((n) => Math.max(0, n - 1))}
                    >
                      −
                    </button>
                    <button
                      type="button"
                      className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-black"
                      onClick={() => setFollowersCount((n) => n + 1)}
                    >
                      + Follow
                    </button>
                  </div>
                </div>

                <div className="border-t border-zinc-800 pt-3 flex items-center justify-between">
                  <div className="text-xs text-zinc-500">Network size</div>
                  <div className="text-sm font-semibold">{networkSize.toLocaleString()}</div>
                </div>

                <p className="text-xs text-zinc-500">
                  Demo-only. Later this updates from real connection requests + mutuals (LinkedIn
                  style).
                </p>
              </div>
            </div>

            {/* Primary fields */}
            <div className="sm:col-span-2 grid gap-2">
              <div className="flex items-center justify-between">
                <label className="text-sm text-zinc-300">Primary fields (pick up to 3)</label>
                <div className="text-xs text-zinc-500">{fieldsRemaining} left</div>
              </div>

              <div className="flex flex-wrap gap-2">
                {FIELD_OPTIONS.map((f) => {
                  const active = fields.includes(f);
                  const disabled = !active && fields.length >= 3;
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => toggleField(f)}
                      disabled={disabled}
                      className={[
                        "rounded-full px-3 py-2 text-xs font-semibold ring-1 transition",
                        active
                          ? "bg-white text-black ring-white"
                          : "bg-white/10 text-white ring-white/10 hover:bg-white/15",
                        disabled ? "opacity-40 cursor-not-allowed hover:bg-white/10" : "",
                      ].join(" ")}
                    >
                      {f}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-zinc-500">
                Public viewers will see these under your profile (like “Primary fields”).
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-8 flex items-center justify-between gap-3">
            <div className="text-xs text-zinc-500">
              Next: we’ll show a public profile preview + pinned video vowches layout.
            </div>
            <button
              type="button"
              onClick={goNext}
              className="rounded-2xl bg-white px-5 py-3 text-sm font-bold text-black"
            >
              Continue →
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
