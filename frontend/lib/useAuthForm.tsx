"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, CircleAlert, X } from "lucide-react";

const base = "http://localhost:8000/api/auth";

export function useAuthForm(action: "login" | "register") {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ message: string; warning: boolean; duplicate?: boolean }>();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const controller = new AbortController();
    fetch(base + "/me", {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    }).then((res) => {
      if (token !== localStorage.getItem("token")) return;
      if (res.ok) router.replace("/dashboard");
      else if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("token_type");
        setNotice({ message: "Your session expired. Please sign in again.", warning: true });
      } else throw new Error();
    }).catch(() => {
      if (!controller.signal.aborted)
        setNotice({ message: "Could not verify your session. Please try again.", warning: false });
    });
    return () => controller.abort();
  }, [router]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(undefined), 8000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const warn = (message: string) => setNotice({ message, warning: true });
    if (!email.trim() || !event.currentTarget.checkValidity() && password)
      return warn("Enter a valid email address.");
    if (!password) return warn("Enter your password.");
    const length = Array.from(password).length;
    if (action === "register" && (length < 15 || length > 256))
      return warn("Use 15 to 256 characters for your password.");

    setLoading(true);
    setNotice(undefined);
    try {
      const response = await fetch(base + "/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (response.status === 409)
        return setNotice({ message: "This email is already registered.", warning: true, duplicate: true });
      if (response.status === 429) return warn("Too many attempts. Try again in a minute.");
      if (response.status === 422) return warn("Check your email address and password.");
      if (response.status === 401)
        return setNotice({ message: "Incorrect email or password.", warning: false });
      if (!response.ok) throw new Error();
      if (action === "register") return router.replace("/login");
      const data = await response.json();
      if (typeof data.access_token !== "string" || !data.access_token) throw new Error();
      localStorage.setItem("token", data.access_token);
      router.replace("/dashboard");
    } catch {
      setNotice({ message: "Could not complete your request. Please try again.", warning: false });
    } finally {
      setLoading(false);
    }
  }

  const toast = notice && (
    <div role="alert" className="fixed top-5 right-5 z-50 flex w-[min(24rem,calc(100vw-2.5rem))] items-start gap-3 rounded-xl border border-white/15 bg-[#191919] p-4 text-sm text-white shadow-xl">
      {notice.warning ? <AlertTriangle size={19} className="shrink-0 text-amber-400" /> :
        <CircleAlert size={19} className="shrink-0 text-red-400" />}
      <div className="flex-1">
        {notice.message}
        {notice.duplicate && <Link href="/login" className="block mt-1 text-[#adf73f] underline">Sign in</Link>}
      </div>
      <button type="button" aria-label="Dismiss notification" onClick={() => setNotice(undefined)}><X size={18} /></button>
    </div>
  );
  return { email, setEmail, password, setPassword, loading, handleSubmit, toast };
}
