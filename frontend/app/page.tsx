"use client";
import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/Navbar";
import TechMarquee from "@/components/TechMarquee";

import { useState } from "react";

export default function Home() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="landing">
      <Navbar isOpen={isOpen} setIsOpen={setIsOpen} />
      <HeroSection isOpen={isOpen} />
      <TechMarquee isOpen={isOpen} />
    </div>
  );
}
