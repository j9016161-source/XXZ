"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import ScannerHero from "@/components/scanner/ScannerHero";
import { Loader2 } from "lucide-react";

// Lazy Load Core Scanner (JIT)
const ScannerCore = dynamic(() => import("@/components/scanner/ScannerCore"), {
  ssr: false,
  loading: () => (
    <div className="h-[100dvh] w-full flex flex-col items-center justify-center bg-[#F9F7F2]">
      <Loader2 className="w-8 h-8 text-[#8C9E8E] animate-spin mb-4" />
      <p className="text-[#2F3E3B]/60 text-sm tracking-widest uppercase font-bold">Initializing Bio-Sensors...</p>
    </div>
  )
});

export default function Home() {
  const [started, setStarted] = useState(false);

  // Stage 1: Hero (Static, Fast)
  if (!started) {
    return <ScannerHero onStart={() => setStarted(true)} />;
  }

  // Stage 2: Core (Heavy, Dynamic)
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-0 bg-[#F9F7F2]">
      <ScannerCore />
    </main>
  );
}
