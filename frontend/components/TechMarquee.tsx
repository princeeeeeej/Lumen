"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

const TECH_STACK = [
  "React",
  "Next.js",
  "FastAPI",
  "LangChain",
  "LangGraph",
  "ChromaDB",
  "Groq",
  "TypeScript",
  "Tailwind CSS",
];

export default function TechMarquee({ isOpen }: { isOpen: Boolean }) {
  const wrapperRef = useRef(null);

  useGSAP(() => {
    gsap.from(wrapperRef.current, {
      opacity: 0,
      y: 30,
      duration: 1.2,
      ease: "power3.out",
    });
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={`${
        isOpen ? "blur-md opacity-40" : "bg-transparent"
      } w-full overflow-hidden border-y border-[#242424] py-4 bg-[#141414] mt-auto transition-all duration-300`}
    >
      <div className="flex w-max animate-marquee items-center gap-12">
        {[...TECH_STACK, ...TECH_STACK].map((tech, i) => (
          <div key={i} className="flex items-center gap-12 shrink-0">
            <span className="text-[#adf73f] text-xs sm:text-sm font-semibold tracking-widest uppercase whitespace-nowrap hover:opacity-80 transition-opacity cursor-default">
              {tech}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#333333]" />
          </div>
        ))}
      </div>
    </div>
  );
}
