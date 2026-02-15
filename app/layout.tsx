// app/layout.tsx
import "./globals.css";
import Link from "next/link";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-white">
        <header className="sticky top-0 z-50 border-b border-white/10 bg-black/70 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-wide">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/10">
                ✓
              </span>
              <span>VowchedMe</span>
            </Link>

            <nav className="flex items-center gap-3 text-sm text-zinc-300">
              <Link className="rounded-lg px-3 py-1 hover:bg-white/10" href="/create">Create</Link>
              <Link className="rounded-lg px-3 py-1 hover:bg-white/10" href="/profile">Profile</Link>
              <Link className="rounded-lg px-3 py-1 hover:bg-white/10" href="/search">Search</Link>
              <Link className="rounded-lg px-3 py-1 hover:bg-white/10" href="/notifications">Notifications</Link>
            </nav>
          </div>
        </header>

        {children}
      </body>
    </html>
  );
}
