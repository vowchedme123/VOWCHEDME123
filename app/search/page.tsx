// app/search/page.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useDemoStore } from "@/lib/demoStore";

export default function SearchPage() {
  const demo = useDemoStore();
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return demo.directory;
    return demo.directory.filter((u) =>
      `${u.name} ${u.title} ${u.city} ${u.state} ${u.primaryFields.join(" ")}`.toLowerCase().includes(s)
    );
  }, [q, demo.directory]);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Search People</h1>
      <p className="mt-1 text-sm text-zinc-400">Demo directory (investor-friendly)</p>

      <div className="mt-5">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, title, city, field…"
          className="w-full rounded-xl bg-white/5 p-3 ring-1 ring-white/10"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {results.map((u) => (
          <div key={u.handle} className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold">{u.name}</div>
              {u.verified && <div className="text-xs rounded-full bg-white/10 px-2 py-1 ring-1 ring-white/10">Verified ✓</div>}
            </div>
            <div className="mt-1 text-sm text-zinc-300">{u.title}</div>
            <div className="mt-1 text-sm text-zinc-400">
              {u.city}, {u.state} • Network: {u.networkSize.toLocaleString()}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {u.primaryFields.slice(0, 3).map((f) => (
                <span key={f} className="rounded-full bg-white/10 px-3 py-1 text-xs ring-1 ring-white/10">
                  {f}
                </span>
              ))}
            </div>

            <div className="mt-4 text-xs text-zinc-500">
              Demo: Clicking a person could route to /u/[handle] later.
            </div>

            <div className="mt-4 flex gap-2">
              <Link href="/profile" className="rounded-xl bg-white/10 px-4 py-2 text-sm ring-1 ring-white/10">
                View profile demo
              </Link>
              <Link href="/create" className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black">
                Give Vowch
              </Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
