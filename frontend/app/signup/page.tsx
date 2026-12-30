"use client";

import { ArrowRight, Mail, Lock } from "lucide-react";
import { useAuthForm } from "../../lib/useAuthForm";
import Link from "next/link";

export default function SignUpPage() {
  const { email, setEmail, password, setPassword, loading, handleSubmit, toast } = useAuthForm("register");

  return (
    <div className="min-h-dvh flex items-center justify-center px-5 py-8 sm:px-8 font-sans bg-[#0c0c0c] text-white">
      <div className="w-full max-w-sm flex flex-col">
        <div className="flex items-center gap-2 mb-6 justify-center">
          <div className="w-2 h-2 rounded-full bg-[#adf73f]" />
          <span className="text-xs tracking-widest text-gray-400 uppercase">
            Create your account
          </span>
        </div>

        <h1 className="text-[clamp(2rem,7vw,2.75rem)] text-balance text-center leading-tight mb-7 font-semibold tracking-tight">
          Start asking <span className="font-light text-gray-400">smarter</span> questions.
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
            <label className="text-xs tracking-widest text-gray-400 uppercase">
              Password
            </label>
            <div className="flex items-center gap-2 border border-[#242424] bg-[#141414] rounded-xl px-4 py-3 focus-within:border-[#adf73f] transition-colors">
              <Lock size={18} className="text-gray-400 shrink-0" />
              <input
                type="password" autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-transparent outline-none w-full min-w-0 text-base sm:text-sm text-white placeholder:text-gray-600"
                required
              />
            </div>
          </div>

          <p className="text-xs text-gray-400">Use 15 to 256 characters for your password.</p>
          <button
            type="submit"
            disabled={loading}
            className="group relative mt-2 px-6 py-3 rounded-xl bg-[#adf73f] hover:bg-[#9ee232] text-black font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            <span>{loading ? "Creating account..." : "Create account"}</span>
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-[#adf73f] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
