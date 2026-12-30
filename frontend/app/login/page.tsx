"use client";

import { ArrowRight, Mail, Lock } from "lucide-react";
import { useAuthForm } from "../../lib/useAuthForm";
import Link from "next/link";

export default function LoginPage() {
  const { email, setEmail, password, setPassword, loading, handleSubmit, toast } = useAuthForm("login");

  return (
    <div className="min-h-dvh flex items-center justify-center px-5 py-8 sm:px-8 font-sans bg-[#0c0c0c] text-white">
      <div className="w-full max-w-sm flex flex-col">
        <div className="flex items-center gap-2 mb-6 justify-center">
          <div className="w-2 h-2 rounded-full bg-[#adf73f]" />
          <span className="text-xs tracking-widest text-gray-400 uppercase">
            Welcome back
          </span>
        </div>

        <h1 className="text-[clamp(2rem,7vw,2.75rem)] text-balance text-center leading-tight mb-7 font-semibold tracking-tight">
          Log in to <span className="font-light text-gray-400">continue</span>.
        </h1>

        {toast}
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs tracking-widest text-gray-400 uppercase">
              Email
            </label>
            <div className="flex items-center gap-2 border border-[#242424] bg-[#141414] rounded-xl px-4 py-3 focus-within:border-[#adf73f] transition-colors">
              <Mail size={18} className="text-gray-400 shrink-0" />
              <input
                type="email" autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="bg-transparent outline-none w-full min-w-0 text-base sm:text-sm text-white placeholder:text-gray-600"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs tracking-widest text-gray-400 uppercase">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-gray-400 hover:text-[#adf73f] transition-colors"
              >
                Forgot?
              </Link>
            </div>
            <div className="flex items-center gap-2 border border-[#242424] bg-[#141414] rounded-xl px-4 py-3 focus-within:border-[#adf73f] transition-colors">
              <Lock size={18} className="text-gray-400 shrink-0" />
              <input
                type="password" autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-transparent outline-none w-full min-w-0 text-base sm:text-sm text-white placeholder:text-gray-600"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group relative mt-2 px-6 py-3 rounded-xl bg-[#adf73f] hover:bg-[#9ee232] text-black font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            <span>{loading ? "Signing in..." : "Sign in"}</span>
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-[#adf73f] hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
