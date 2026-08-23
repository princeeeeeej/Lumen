"use client";

import { ArrowRight, Mail, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("token")) {
      router.push("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("token_type", data.token_type);
        router.push("/dashboard");
      } else {
        console.error("Login failed:", data.detail);
      }
    } catch (err) {
      console.error("Network error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-[#0c0c0c] text-white">
      <div className="w-full max-w-sm flex flex-col">
        <div className="flex items-center gap-2 mb-6 justify-center">
          <div className="w-2 h-2 rounded-full bg-[#adf73f]" />
          <span className="text-xs tracking-widest text-gray-400 uppercase">
            Welcome back
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl text-center leading-tight mb-8 font-bold">
          Log in to <span className="font-light text-gray-400">continue</span>.
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs tracking-widest text-gray-400 uppercase">
              Email
            </label>
            <div className="flex items-center gap-2 border border-[#242424] bg-[#141414] rounded-xl px-4 py-3 focus-within:border-[#adf73f] transition-colors">
              <Mail size={18} className="text-gray-400 shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="bg-transparent outline-none w-full text-sm text-white placeholder:text-gray-600"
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
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-transparent outline-none w-full text-sm text-white placeholder:text-gray-600"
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
