"use client";

import Link from "next/link";
import { useMemo } from "react";
import SignalGraph from "@/app/components/SignalGraph";
import { buildSignalHistory } from "@/lib/reputation";
import { useDemoStore, getSignal } from "@/lib/demoStore";

export default function PublicProfilePage() {
  const demo = useDemoStore();

  const signal = useMemo(() => getSignal(), [demo.vowches]);
  const score = signal.score;
  const history = useMemo(() => buildSignalHistory(score), [score]);

  // If owner set Private → outsiders see basic profile only (no score/graph)
  const canShowSignal = demo.profile.signalPublic;

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-5xl px-6 py-6 flex items-center justify-between">
        <Link href="/" className="text-lg font-semibold">
          VowchedMe
        </Link>
        <Link
          href="/profile"
          className="rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10"
        >
          Owner View
        </Link>
      </div>

      <div className="mx-auto max-w-5xl px-6">
        <div className="rounded-3xl bg-white/5 ring-1 ring-white/10 p-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 overflow-hidden rounded-full bg-white/10 ring-2 ring-white/10">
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

            <div>
              <div className="text-2xl font-semibold">{demo.profile.name}</div>
              <div className="text-zinc-300">{demo.profile.title}</div>
              <div className="text-sm text-zinc-400">
                {demo.profile.city}, {demo.profile.state} • Network:{" "}
                {demo.profile.networkSize.toLocaleString()}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {demo.profile.primaryFields.map((f) => (
                  <span
                    key={f}
                    className="rounded-full bg-white/5 px-3 py-1 text-xs ring-1 ring-white/10"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 text-sm text-zinc-300">
            {demo.profile.summary?.trim()
              ? demo.profile.summary
              : "This user hasn’t added a summary yet."}
          </div>
        </div>

        {!canShowSignal ? (
          <div className="mt-6 rounded-3xl bg-white/5 ring-1 ring-white/10 p-6 text-zinc-400">
            This user’s signal is currently private.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-3xl bg-white/5 ring-1 ring-white/10 p-6">
              <div className="text-xs text-zinc-400">Reputation Signal</div>
              {signal.forming ? (
                <div className="mt-2">
                  <div className="text-2xl font-semibold">Signal still forming</div>
                  <div className="text-sm text-zinc-400 mt-1">
                    Verified vowches: {signal.verifiedCount}/3
                  </div>
                </div>
              ) : (
                <div className="mt-2 flex items-end justify-between">
                  <div className="text-4xl font-semibold">{score}</div>
                  <div className="text-xs text-zinc-400">Max 1000</div>
                </div>
              )}
            </div>

            <SignalGraph points={history} />
          </div>
        )}

        <div className="h-12" />
      </div>
    </main>
  );
}