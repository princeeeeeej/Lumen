"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useSyncExternalStore, useRef, useState } from "react";
import ScrambleTextPlugin from "gsap/ScrambleTextPlugin";

gsap.registerPlugin(ScrambleTextPlugin);

function NavLink({ children }: { children: string }) {
  const innerRef = useRef<HTMLDivElement>(null);

  const handleEnter = () => {
    gsap.to(innerRef.current, { y: "-50%", duration: 0.5, ease: "power3.out" });
  };
  const handleLeave = () => {
    gsap.to(innerRef.current, { y: "0%", duration: 0.5, ease: "power3.out" });
  };

  return (
    <div
      className="relative overflow-hidden h-[1.4em] leading-[1.4] whitespace-nowrap cursor-pointer text-gray-300 hover:text-white transition-colors"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <div ref={innerRef} className="flex flex-col">
        <span>{children}</span>
        <span aria-hidden className="text-[#adf73f]">{children}</span>
      </div>
    </div>
  );
}

function MagneticButton({ children }: { children: React.ReactNode }) {
  const btnRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent) => {
    const rect = btnRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    gsap.to(btnRef.current, { x: x * 0.3, y: y * 0.3, duration: 0.3, ease: "power2.out" });
  };
  const handleLeave = () => {
    gsap.to(btnRef.current, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" });
  };

  return (
    <div ref={btnRef} onMouseMove={handleMove} onMouseLeave={handleLeave}>
      {children}
    </div>
  );
}

function ScrambleText() {
  const titleRef = useRef(null);
  useGSAP(() => {
    gsap.from(titleRef.current, { scrambleText: "#%&$0", duration: 0.8 });
  }, []);

  return <span ref={titleRef} className="text-3xl text-white font-bold tracking-wide">Lumen</span>;
}

function subscribeAuth(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}

export default function Navbar({
  isOpen,
  setIsOpen,
}: {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
}) {
  const [isMounted, setIsMounted] = useState(false);
  const isAuthed = useSyncExternalStore(subscribeAuth, () => !!localStorage.getItem("token"), () => false);
  const navContainer = useRef(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLButtonElement[]>([]);
  const router = useRouter();



  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    const close = () => setIsOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [setIsOpen]);

  const MOBILE_LINKS = isAuthed
    ? ["FEATURES", "PIPELINE", "DASHBOARD", "LOG OUT"]
    : ["FEATURES", "PIPELINE", "SIGN IN", "SIGN UP"];

  useGSAP(() => {
    gsap.from(navContainer.current, { y: -20, opacity: 0, duration: 1, ease: "power4.out" });
  }, []);

  const openMenu = () => {
    setIsMounted(true);
    setIsOpen(true);
  };

  const closeMenu = () => {
    setIsOpen(false);
    gsap.to(menuRef.current, {
      y: -20,
      opacity: 0,
      duration: 0.35,
      ease: "power3.in",
      onComplete: () => setIsMounted(false),
    });
  };

  const toggleMenu = () => {
    if (isOpen) closeMenu();
    else openMenu();
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("token_type");
    window.dispatchEvent(new Event("storage"));
    router.push("/");
  };

  useGSAP(() => {
    if (isOpen && menuRef.current) {
      gsap.fromTo(menuRef.current, { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" });
      gsap.fromTo(
        linksRef.current,
        { y: -12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.06, delay: 0.1, ease: "power3.out" }
      );
    }
  }, [isOpen]);

  return (
    <nav className="landing-nav relative z-50 flex items-center justify-between">
      <div className={`${isOpen ? "blur-xs" : "bg-transparent"}`}>
        <ScrambleText />
      </div>

      {/* Desktop Navigation */}
      <div
        ref={navContainer}
        className={`hidden md:flex font-sans text-xs tracking-wide items-center justify-between rounded-full py-1.5 px-2 gap-6 font-medium border border-[#242424] bg-[#141414] shadow-lg`}
      >
        <div className="flex gap-6 pl-4">
          <NavLink>FEATURES</NavLink>
          <NavLink>PIPELINE</NavLink>
        </div>
        <div className="flex items-center gap-5">
          {isAuthed ? (
            <>
              <Link href="/dashboard">
                <NavLink>DASHBOARD</NavLink>
              </Link>
              <MagneticButton>
                <div
                  className="flex items-center gap-1 cursor-pointer bg-[#adf73f] hover:bg-[#9ee232] text-black font-semibold rounded-full px-4 py-2 transition-colors"
                  onClick={handleLogout}
                >
                  <span className="text-xs tracking-wider">LOG OUT</span>
                  <ArrowUpRight size={16} className="text-black" />
                </div>
              </MagneticButton>
            </>
          ) : (
            <>
              <Link href="/login">
                <NavLink>SIGN IN</NavLink>
              </Link>
              <MagneticButton>
                <div
                  className="flex items-center gap-1 cursor-pointer bg-[#adf73f] hover:bg-[#9ee232] text-black font-semibold rounded-full px-4 py-2 transition-colors"
                  onClick={() => {
                    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
                    router.push(token ? "/dashboard" : "/signup");
                  }}
                >
                  <span className="text-xs tracking-wider">GET STARTED</span>
                  <ArrowUpRight size={16} className="text-black" />
                </div>
              </MagneticButton>
            </>
          )}
        </div>
      </div>

      {/* Mobile Toggle Button */}
      <div className="md:hidden flex items-center z-50">
        <button
          onClick={toggleMenu}
          className="text-white p-2 rounded-lg bg-[#141414] border border-[#242424]"
          aria-label="Toggle menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && isMounted && (
        <div
          ref={menuRef}
          className="absolute top-full right-0 max-h-[70dvh] overflow-y-auto font-sans bg-[#141414] border border-[#242424] rounded-2xl flex flex-col justify-end items-stretch gap-2 p-4 text-sm font-medium z-40 opacity-0 shadow-2xl"
        >
          {MOBILE_LINKS.map((label, i) => (
            <button
              key={label}
              ref={(el) => {
                if (el) linksRef.current[i] = el;
              }}
              className="cursor-pointer opacity-0 text-left py-2 px-3 rounded-lg text-gray-300 hover:text-black hover:bg-[#adf73f] transition-colors"
              onClick={() => {
                if (label === "LOG OUT") handleLogout();
                else if (label === "DASHBOARD") router.push("/dashboard");
                else if (label === "SIGN IN") router.push("/login");
                else if (label === "SIGN UP") router.push("/signup");
                closeMenu();
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
