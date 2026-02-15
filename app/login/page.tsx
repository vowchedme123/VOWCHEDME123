"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    // demo behavior only
    if (email && password) {
      router.push("/profile");
    }
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-10 items-center">

        {/* LEFT SIDE — Brand Pitch */}
        <div className="space-y-6">
          <h1 className="text-5xl font-bold leading-tight">
            VowchedMe
          </h1>

          <p className="text-xl text-zinc-300">
            Your reputation should be verified, visible, and earned.
          </p>

          <p className="text-zinc-400">
            Build trust. Showcase real endorsements.  
            Own your professional signal.
          </p>
        </div>

        {/* RIGHT SIDE — Login Card */}
        <div className="bg-white/5 rounded-3xl p-8 ring-1 ring-white/10">
          <form onSubmit={handleLogin} className="space-y-4">

            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl bg-black/40 p-3 ring-1 ring-white/10 focus:outline-none focus:ring-white/30"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl bg-black/40 p-3 ring-1 ring-white/10 focus:outline-none focus:ring-white/30"
            />

            <button
              type="submit"
              className="w-full rounded-xl bg-white text-black py-3 font-semibold hover:bg-white/90 transition"
            >
              Log In
            </button>

            <div className="text-center text-sm text-zinc-400">
              Don’t have an account?{" "}
              <span
                onClick={() => router.push("/signup")}
                className="text-white cursor-pointer hover:underline"
              >
                Create Account
              </span>
            </div>

          </form>
        </div>
      </div>
    </main>
  );
}
