"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";
import { ChapterTransition } from "@/components/chapters/ChapterTransition";
import { VintageEnvelope } from "@/components/chapters/VintageEnvelope";
import { ParchmentLetter } from "@/components/chapters/ParchmentLetter";

const FinalLetterScene = dynamic(
  () =>
    import("@/components/chapters/FinalLetterScene").then(
      (mod) => mod.FinalLetterScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border border-[#C9A878]/25 border-t-[#C9A878]" />
          <span className="text-[11px] tracking-[0.24em] uppercase text-[#85818A]">
            Lighting the midnight desk...
          </span>
        </div>
      </div>
    ),
  }
);

type LetterStage = "arrival" | "envelope" | "letter";

export function FinalLetterChapter() {
  const chapter = CHAPTERS[10]; // 11. Always, Rudraa
  const triggerRef = useRef<HTMLDivElement | null>(null);

  const [inView, setInView] = useState(false);
  const [stage, setStage] = useState<LetterStage>("arrival");
  const [flightKey, setFlightKey] = useState(0);

  useEffect(() => {
    const el = triggerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleReplay = () => {
    setStage("arrival");
    setFlightKey((k) => k + 1);
    setInView(true);
  };

  return (
    <ChapterTransition
      chapter={chapter}
      className="min-h-screen bg-gradient-to-b from-[#14100C] via-[#07080C] to-[#07080C] pb-28"
    >
      <div
        ref={triggerRef}
        className="relative mx-auto max-w-5xl px-6 md:px-10"
      >
        {/* Stage 1: 3D Midnight Desk & Carrier Pigeon Arrival */}
        {stage === "arrival" && (
          <div className="relative flex flex-col items-center">
            <div className="relative h-[400px] w-full overflow-hidden rounded-2xl border border-[#C9A878]/15 bg-[#09090D]/80 sm:h-[460px]">
              <FinalLetterScene
                key={flightKey}
                startFlight={inView}
                onDelivered={() => setStage("envelope")}
              />
            </div>
            <p className="mt-5 font-editorial text-lg italic text-[#C9A878]/85">
              A white messenger crosses the midnight sky...
            </p>
            <button
              type="button"
              onClick={() => setStage("envelope")}
              className="mt-3 text-[11px] tracking-[0.2em] uppercase text-[#85818A] underline-offset-4 hover:text-[#C9A878] hover:underline"
            >
              Skip to the envelope
            </button>
          </div>
        )}

        {/* Stage 2: Interactive Vintage Envelope & Red Silk Thread Pull */}
        {stage === "envelope" && (
          <div className="relative flex flex-col items-center">
            <VintageEnvelope onOpened={() => setStage("letter")} />
            <button
              type="button"
              onClick={handleReplay}
              className="mt-6 flex items-center gap-1.5 text-[11px] tracking-[0.18em] uppercase text-[#85818A] transition-colors hover:text-[#C9A878]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Replay Messenger Arrival</span>
            </button>
          </div>
        )}

        {/* Stage 3: Multi-Page Old-World Handwritten Letter & Final Signature */}
        {stage === "letter" && (
          <div className="relative flex flex-col items-center">
            <div className="mb-6 text-center">
              <h3 className="font-handwritten text-4xl text-[#F0E8DE] sm:text-5xl">
                My Heart to Yours
              </h3>
              <p className="mt-1 text-[11px] tracking-[0.26em] uppercase text-[#C9A878]/80">
                Every word, a little piece of me
              </p>
            </div>
            <ParchmentLetter />
          </div>
        )}
      </div>
    </ChapterTransition>
  );
}
