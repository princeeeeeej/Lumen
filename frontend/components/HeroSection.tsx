"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ArrowRight, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef } from "react";

export default function HeroSection({ isOpen }: { isOpen: boolean }) {
  const heroRef = useRef(null);
  const router = useRouter();

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(".hero-item", {
      opacity: 0,
      y: 24,
      duration: 0.7,
      stagger: 0.07,
      ease: "power3.out",
    });
  }, { scope: heroRef });

  return (
    <main ref={heroRef} className="landing-hero" inert={isOpen}>
      <div className="hero-heading">
        <div className="hero-item inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-sans text-xs font-medium text-zinc-300">
          <Sparkles size={14} className="text-[#adf73f]" aria-hidden />
          Agentic RAG Engine
        </div>
        <h1 className="hero-item">
          Ask your{" "}
          <em className="font-serif text-[#adf73f]">documents</em>{" "}
          <span className="block">anything.</span>
        </h1>
      </div>
      <div className="hero-details">
        <h2 className="hero-item">Get grounded answers, cited.</h2>
        <p className="hero-item">
          Upload a PDF and ask a question. Lumen checks the relevant passages
          and links each answer to the page it came from.
        </p>
        <button
          className="hero-item group inline-flex min-h-11 cursor-pointer items-center gap-3 whitespace-nowrap rounded-full bg-[#adf73f] px-8 py-3 font-sans font-semibold text-black transition-colors hover:bg-[#9ee232]"
          onClick={() => router.push(localStorage.getItem("token") ? "/dashboard" : "/signup")}
        >
          Try Now
          <ArrowRight size={18} className="motion-safe:transition-transform group-hover:translate-x-1" aria-hidden />
        </button>
      </div>
    </main>
  );
}
