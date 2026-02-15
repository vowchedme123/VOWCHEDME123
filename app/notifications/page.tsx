"use client";

import Link from "next/link";
import { markAllRead, useDemoStore } from "@/lib/demoStore";

export default function NotificationsPage() {
  const demo = useDemoStore();

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-4xl px-6 pt-8">
        <div className="flex items-center justify-between">
          <Link href="/profile" className="text-sm text-zinc-300 hover:text-white">
            <span className="font-semibold">VowchedMe</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/profile"
              className="rounded-xl bg-white/5 px-3 py-2 text-xs ring-1 ring-white/10 hover:bg-white/10"
            >
              Back to profile
            </Link>

            <button
              onClick={markAllRead}
              className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-black hover:bg-white/90"
            >
              Mark all read
            </button>
          </div>
        </div>

        <h1 className="mt-6 text-2xl font-semibold">Notifications</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Demo feed (time decay, vowch updates, requests, resume pings).
        </p>

        <div className="mt-6 space-y-3">
          {demo.notifications.length === 0 ? (
            <div className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6 text-sm text-zinc-300">
              No notifications.
            </div>
          ) : (
            demo.notifications.map((n) => (
              <div
                key={n.id}
                className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="text-xs text-zinc-400">{n.type}</div>
                  <div className="text-xs text-zinc-500">
                    {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="mt-2 text-sm text-zinc-200">{n.message}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}