"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ArrowRight, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef } from "react";

export default function HeroSection({ isOpen }: { isOpen: Boolean }) {
  const heroRef = useRef(null);
  const router = useRouter();

  useGSAP(() => {
    gsap.from(".hero1", {
      opacity: 0,
      y: 80,
      duration: 1,
      ease: "power4.out",
    });
    gsap.from(".hero2", {
      opacity: 0,
      y: 60,
      duration: 1,
      delay: 0.1,
      ease: "power3.out",
    });
    gsap.from(".desc", {
      opacity: 0,
      y: 40,
      duration: 1,
      delay: 0.2,
      ease: "power2.out",
    });
    gsap.from(".try-now", {
      opacity: 0,
      scale: 0.9,
      duration: 1.2,
      delay: 0.3,
      ease: "back.out(1.7)",
    });
  }, []);

  return (
    <div
      ref={heroRef}
      className={`${
        isOpen ? "blur-md opacity-30 pointer-events-none" : "opacity-100"
      } mx-6 my-8 md:mx-14 flex flex-col justify-center md:justify-start md:grid md:grid-cols-2 flex-1 transition-all duration-300 relative z-10`}
    >
      <div className="flex flex-col mt-4 md:mt-16">
        <div className="flex flex-col gap-4 md:gap-6 text-center md:text-start relative">

          {/* Subtle Ambient Glow Effect */}
          <div className="absolute -top-10 -left-10 w-72 h-72 bg-[#adf73f]/10 rounded-full blur-3xl pointer-events-none -z-10" />

          {/* Badge */}
          <div className="hero1 flex items-center justify-center md:justify-start">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141414] border border-[#242424] text-xs font-medium text-gray-300">
              <Sparkles size={13} className="text-[#adf73f]" />
              <span>Agentic RAG Engine</span>
            </div>
          </div>

          {/* Main Title */}
          <div className="overflow-hidden">
            <h1 className="text-5xl sm:text-7xl md:text-[82px] md:leading-[1.08] font-bold text-white tracking-tight hero1">
              Ask your{" "}
              <span className="font-serif italic font-normal text-[#adf73f]">
                documents
              </span>{" "}
              anything.
            </h1>
          </div>

          {/* Subtitle & Description */}
          <div className="flex flex-col relative">
            <div className="overflow-hidden">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-medium text-gray-300 hero2">
                Get grounded answers, cited.
              </h2>
            </div>
            <div className="overflow-hidden">
              <p className="w-full max-w-xl mt-4 text-xs sm:text-sm md:text-base text-gray-400 font-normal leading-relaxed desc">
                Upload a PDF, ask a question, and get an answer grounded in the
                exact page it came from, powered by agentic retrieval that
                checks its own work before responding.
              </p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-center md:justify-start mt-8 md:mt-10 try-now">
          <button
            className="group relative flex items-center gap-2.5 px-8 py-3.5 text-base md:text-lg bg-[#adf73f] hover:bg-[#9ee232] text-black font-semibold rounded-2xl w-fit cursor-pointer transition-all duration-300 shadow-[0_0_20px_rgba(173,247,63,0.2)] hover:shadow-[0_0_30px_rgba(173,247,63,0.4)] hover:scale-[1.02] active:scale-[0.98]"
            onClick={() => {
              const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
              if (token) {
                router.push("/dashboard");
              } else {
                router.push("/signup");
              }
            }}
          >
            <span>Try Now</span>
            <ArrowRight
              size={18}
              className="group-hover:translate-x-1 transition-transform"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
