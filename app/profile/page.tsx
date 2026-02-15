// app/profile/page.tsx
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import SignalGraph from "@/app/components/SignalGraph";
import {
  useDemoStore,
  getSignal,
  togglePin,
  setSignalPublic,
} from "@/lib/demoStore";

export default function ProfilePage() {
  const demo = useDemoStore();

  // ✅ show banner/profile immediately after upload (already stored as base64 in demoStore)
  const bannerSrc = demo.profile.bannerImage?.trim() || "";
  const profileSrc = demo.profile.profileImage?.trim() || "";

  const [showAllPinned, setShowAllPinned] = useState(false);

  const pinned = useMemo(
    () => demo.vowches.filter((v) => v.pinned),
    [demo.vowches]
  );
  const pinnedToShow = showAllPinned ? pinned : pinned.slice(0, 3);

  const signal = getSignal();

  // basic history demo points derived from current score
  const history = useMemo(
    () => [
      { label: "0–3 months", value: Math.max(0, signal.score - 220) },
      { label: "3–6 months", value: Math.max(0, signal.score - 80) },
      { label: "6–9 months", value: signal.score },
    ],
    [signal.score]
  );

  return (
    <main className="min-h-screen bg-black text-white">
      {/* Banner */}
      <div className="relative h-56 w-full overflow-hidden bg-white/5 ring-1 ring-white/10">
        {bannerSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bannerSrc}
            alt="Banner"
            className="h-full w-full object-cover opacity-90"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
            Add a banner image in Edit Profile
          </div>
        )}
      </div>

      <div className="mx-auto max-w-6xl px-6">
        {/* Header row */}
        <div className="-mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-end gap-5">
            {/* Profile photo */}
            <div className="h-24 w-24 overflow-hidden rounded-full bg-white/10 ring-2 ring-black">
              {profileSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profileSrc}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-zinc-400">
                  Photo
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-3">
                <div className="text-2xl font-semibold">{demo.profile.name}</div>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-zinc-200">
                  Verified
                </span>
              </div>
              <div className="text-sm text-zinc-300">{demo.profile.title}</div>
              <div className="text-sm text-zinc-400">
                {demo.profile.city}, {demo.profile.state} • Network: 0
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                {(demo.profile.primaryFields || []).slice(0, 3).map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-white/10 px-3 py-1 text-xs text-zinc-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link
              href="/create"
              className="rounded-xl bg-white px-5 py-2 text-sm font-semibold text-black"
            >
              Give Vowch
            </Link>
            <Link
              href="/notifications"
              className="rounded-xl bg-white/10 px-5 py-2 text-sm font-semibold ring-1 ring-white/10"
            >
              Notifications
            </Link>
            <Link
              href="/profile/edit"
              className="rounded-xl bg-white/10 px-5 py-2 text-sm font-semibold ring-1 ring-white/10"
            >
              Edit Profile
            </Link>
          </div>
        </div>

        {/* About */}
        <div className="mt-6 rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
          <div className="text-sm font-semibold">About</div>
          <div className="mt-2 text-sm text-zinc-300">
            {demo.profile.summary?.trim()
              ? demo.profile.summary
              : "Add a short summary in Edit Profile."}
          </div>
        </div>

        {/* Main grid */}
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Left: Signal + history */}
          <div className="md:col-span-2">
            <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm text-zinc-400">Reputation Signal</div>
                  <div className="mt-1 text-4xl font-semibold">
                    {signal.score}
                  </div>
                  <div className="mt-1 text-xs text-zinc-400">Max 1000</div>
                </div>

                {/* Public toggle */}
                <div className="flex items-center gap-3">
                  <div className="text-xs text-zinc-400">Public</div>
                  <button
                    type="button"
                    onClick={() => setSignalPublic(!demo.profile.signalPublic)}
                    className={[
                      "relative h-7 w-12 rounded-full ring-1 ring-white/15 transition",
                      demo.profile.signalPublic ? "bg-white" : "bg-white/10",
                    ].join(" ")}
                    aria-label="Toggle signal visibility"
                  >
                    <span
                      className={[
                        "absolute top-1 h-5 w-5 rounded-full transition",
                        demo.profile.signalPublic
                          ? "left-6 bg-black"
                          : "left-1 bg-white",
                      ].join(" ")}
                    />
                  </button>
                </div>
              </div>

              {/* Graph */}
              <div className="mt-5">
                <div className="text-sm font-semibold">Signal History</div>
                <div className="mt-3">
                  <SignalGraph points={history} />
                </div>
                <div className="mt-2 text-xs text-zinc-400">
                  Signals build over time. No single action dramatically changes
                  your score.
                </div>
              </div>
            </div>

            {/* Career Highlights (kept from your UI) */}
            <div className="mt-8 rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
              <div className="text-sm font-semibold">Career Highlights</div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-zinc-300">
                <li>Top Marketing Guru Award 2026</li>
                <li>Featured on Diary of a CEO Podcast</li>
              </ul>
            </div>
          </div>

          {/* Right: Pinned Vowches */}
          <aside>
            <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">Pinned Vowches</div>
                <div className="text-xs text-zinc-400">
                  {pinned.length} pinned
                </div>
              </div>

              {pinned.length === 0 ? (
                <div className="mt-3 text-sm text-zinc-400">
                  No pinned vowches yet. Create one and pin it.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {pinnedToShow.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-2xl bg-black/30 p-4 ring-1 ring-white/10"
                    >
                      <div className="text-sm font-semibold">{v.headline}</div>
                      <div className="mt-1 text-xs text-zinc-400">
                        For: <span className="text-zinc-200">{v.person}</span> •
                        From:{" "}
                        <span className="text-zinc-200">
                          {String(v.voucherRoleTier).replaceAll("_", " ")}
                        </span>
                      </div>

                      <button
                        className="mt-3 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/10 hover:bg-white/15"
                        onClick={() => togglePin(v.id)}
                      >
                        Unpin
                      </button>
                    </div>
                  ))}

                  {pinned.length > 3 && (
                    <button
                      className="mt-2 w-full rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/10 hover:bg-white/15"
                      onClick={() => setShowAllPinned((x) => !x)}
                    >
                      {showAllPinned ? "Show less" : "See more"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>

        <div className="h-12" />
      </div>
    </main>
  );
}
