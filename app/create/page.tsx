"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  addVowch,
  canIssueVowchNow,
  remainingMonthlyVowches,
  togglePin,
  useDemoStore,
  setPlan,
} from "@/lib/demoStore";

const SUPER_POWERS = [
  "Timely",
  "Leader",
  "Subject Matter Expert",
  "Team Player",
  "High Integrity",
  "Great Communicator",
  "Problem Solver",
  "Consistent",
  "Teachable",
  "Culture Builder",
];

export default function CreatePage() {
  const demo = useDemoStore();

  const [person, setPerson] = useState("Que Ewing");
  const [headline, setHeadline] = useState(SUPER_POWERS[0]);
  const [category, setCategory] = useState<"COWORKER_PEER" | "MANAGER" | "DIRECT_REPORT">(
    "COWORKER_PEER"
  );
  const [voucherRoleTier, setVoucherRoleTier] = useState<
    "INTERN" | "IC" | "MANAGER" | "DIRECTOR" | "VP" | "C_LEVEL"
  >("DIRECTOR");
  const [verified, setVerified] = useState(true);
  const [pinNow, setPinNow] = useState(false);

  const canIssue = useMemo(() => canIssueVowchNow(), [demo.issuedThisMonth, demo.issuedMonthKey]);
  const remaining = useMemo(
    () => remainingMonthlyVowches(),
    [demo.issuedThisMonth, demo.issuedMonthKey]
  );

  function handleCreate() {
    if (!canIssue) return;

    const v = addVowch({
      person,
      headline,
      category,
      voucherRoleTier,
      verified,
      pinned: false,
      refreshedAt: null,
      revokedAt: null,
    });

    if (pinNow) togglePin(v.id);

    setPerson("Que Ewing");
    setHeadline(SUPER_POWERS[0]);
    setCategory("COWORKER_PEER");
    setVoucherRoleTier("DIRECTOR");
    setVerified(true);
    setPinNow(false);
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-6xl px-6 pt-8">
        <div className="flex items-center justify-between">
          <Link href="/profile" className="text-sm text-zinc-300 hover:text-white">
            <span className="font-semibold">VowchedMe</span>
          </Link>

          <div className="flex items-center gap-2">
            <div className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-2 text-xs text-zinc-300">
              Pinned plan (demo)
            </div>
            <div className="flex overflow-hidden rounded-2xl ring-1 ring-white/10">
              <button
                onClick={() => setPlan("FREE")}
                className={[
                  "px-3 py-2 text-xs",
                  demo.plan === "FREE" ? "bg-white text-black" : "bg-white/5 text-zinc-200",
                ].join(" ")}
              >
                Free (3)
              </button>
              <button
                onClick={() => setPlan("PLUS")}
                className={[
                  "px-3 py-2 text-xs",
                  demo.plan === "PLUS" ? "bg-white text-black" : "bg-white/5 text-zinc-200",
                ].join(" ")}
              >
                Plus (6) $20
              </button>
              <button
                onClick={() => setPlan("PRO")}
                className={[
                  "px-3 py-2 text-xs",
                  demo.plan === "PRO" ? "bg-white text-black" : "bg-white/5 text-zinc-200",
                ].join(" ")}
              >
                Pro (9) $50
              </button>
            </div>
          </div>
        </div>

        <h1 className="mt-6 text-3xl font-semibold">Create a Vowch</h1>
        <div className="mt-2 text-sm text-zinc-400">
          Monthly limit: <span className="text-zinc-200 font-medium">3 vowches</span> (no rollover) ·{" "}
          Remaining this month: <span className="text-zinc-200 font-medium">{remaining}</span>
        </div>

        {!canIssue && (
          <div className="mt-4 rounded-2xl bg-red-500/10 ring-1 ring-red-500/20 p-4 text-sm text-red-200">
            Monthly vowch limit reached (3/3). No rollover.
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="md:col-span-2 rounded-3xl bg-white/5 ring-1 ring-white/10 p-6">
            <div className="text-lg font-semibold">New Vowch</div>
            <div className="mt-1 text-sm text-zinc-400">
              Positive-only. No ratings. Just signal building.
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <div className="text-sm text-zinc-300 mb-2">Person receiving this vowch</div>
                <input
                  value={person}
                  onChange={(e) => setPerson(e.target.value)}
                  className="w-full rounded-2xl bg-black/30 p-3 ring-1 ring-white/10 outline-none"
                />
              </div>

              <div>
                <div className="text-sm text-zinc-300 mb-2">What’s their Super Power?</div>
                <select
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full rounded-2xl bg-black/30 p-3 ring-1 ring-white/10 outline-none"
                >
                  {SUPER_POWERS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <div className="text-sm text-zinc-300 mb-2">Category</div>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full rounded-2xl bg-black/30 p-3 ring-1 ring-white/10 outline-none"
                  >
                    <option value="COWORKER_PEER">Coworker / Peer</option>
                    <option value="MANAGER">Manager</option>
                    <option value="DIRECT_REPORT">Direct report</option>
                  </select>
                </div>

                <div>
                  <div className="text-sm text-zinc-300 mb-2">Voucher role tier</div>
                  <select
                    value={voucherRoleTier}
                    onChange={(e) => setVoucherRoleTier(e.target.value as any)}
                    className="w-full rounded-2xl bg-black/30 p-3 ring-1 ring-white/10 outline-none"
                  >
                    <option value="INTERN">Intern</option>
                    <option value="IC">IC</option>
                    <option value="MANAGER">Manager</option>
                    <option value="DIRECTOR">Director</option>
                    <option value="VP">VP</option>
                    <option value="C_LEVEL">C-Level</option>
                  </select>
                </div>
              </div>

              <div className="rounded-2xl bg-black/30 ring-1 ring-white/10 p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">Voucher verified</div>
                  <div className="text-xs text-zinc-500">Demo toggle for now</div>
                </div>
                <button
                  type="button"
                  onClick={() => setVerified((v) => !v)}
                  className={[
                    "rounded-full px-4 py-2 text-xs font-semibold ring-1",
                    verified
                      ? "bg-emerald-400/20 text-emerald-200 ring-emerald-400/30"
                      : "bg-white/5 text-zinc-200 ring-white/10",
                  ].join(" ")}
                >
                  {verified ? "On" : "Off"}
                </button>
              </div>

              <div className="rounded-2xl bg-black/30 ring-1 ring-white/10 p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">Pin this vowch</div>
                  <div className="text-xs text-zinc-500">
                    Shows on public page. Free shows 3. Plus 6. Pro 9.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPinNow((v) => !v)}
                  className={[
                    "rounded-full px-4 py-2 text-xs font-semibold ring-1",
                    pinNow ? "bg-white text-black ring-white" : "bg-white/5 text-zinc-200 ring-white/10",
                  ].join(" ")}
                >
                  {pinNow ? "Pin" : "Off"}
                </button>
              </div>

              <button
                onClick={handleCreate}
                disabled={!canIssue}
                className={[
                  "mt-2 w-full rounded-2xl py-4 text-sm font-semibold",
                  canIssue ? "bg-white text-black hover:bg-white/90" : "bg-white/10 text-zinc-500",
                ].join(" ")}
              >
                Create Vowch
              </button>
            </div>
          </div>

          <div className="rounded-3xl bg-white/5 ring-1 ring-white/10 p-6">
            <div className="text-lg font-semibold">Pinned preview</div>
            <div className="mt-2 rounded-2xl bg-black/30 ring-1 ring-white/10 p-4 text-sm text-zinc-300">
              Create a vowch and pin it to see it on the Profile page.
            </div>

            <div className="mt-6 text-sm font-semibold">All vowches</div>
            <div className="mt-1 text-xs text-zinc-500">{demo.vowches.length} total</div>
          </div>
        </div>
      </div>
    </main>
  );
}
