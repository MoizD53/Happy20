"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Mic, Sparkles, Wind } from "lucide-react";
import { useAudioPlayer } from "@/context/AudioContext";
import {
  GoldenParticles,
  GoldenParticlesHandle,
} from "@/components/atmosphere/GoldenParticles";
import { CakeCelebrationDoodles } from "@/components/cake/CakeCelebrationDoodles";
import { ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/gsap";

const BirthdayCakeScene = dynamic(
  () =>
    import("@/components/cake/BirthdayCakeScene").then(
      (mod) => mod.BirthdayCakeScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border border-[#C9A878]/25 border-t-[#C9A878]" />
          <span className="text-[11px] tracking-[0.26em] uppercase text-[#85818A]">
            Preparing your cake...
          </span>
        </div>
      </div>
    ),
  }
);

const CANDLE_COUNT = 6;

export function BirthdayCakeHero() {
  const { play } = useAudioPlayer();
  const particlesRef = useRef<GoldenParticlesHandle | null>(null);
  const celebrationRef = useRef<HTMLDivElement | null>(null);

  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number | null>(null);

  const [candlesLit, setCandlesLit] = useState<boolean[]>(
    () => Array(CANDLE_COUNT).fill(true)
  );
  const [isBlowingSeq, setIsBlowingSeq] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const [knifePicked, setKnifePicked] = useState(false);
  const [cutProgress, setCutProgress] = useState(0);
  const [isCut, setIsCut] = useState(false);

  const allCandlesOut = candlesLit.every((lit) => !lit);

  const stopMic = useCallback(() => {
    if (micRafRef.current !== null) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;
    if (micCtxRef.current) {
      void micCtxRef.current.close();
      micCtxRef.current = null;
    }
    setMicActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopMic();
    };
  }, [stopMic]);

  const extinguishCandles = useCallback(() => {
    if (isBlowingSeq || allCandlesOut) return;
    setIsBlowingSeq(true);
    stopMic();

    if (prefersReducedMotion()) {
      setCandlesLit(Array(CANDLE_COUNT).fill(false));
      particlesRef.current?.burst(0.5, 0.42);
      return;
    }

    // Extinguish candles in a natural coordinated sequence
    for (let i = 0; i < CANDLE_COUNT; i++) {
      window.setTimeout(() => {
        setCandlesLit((prev) => {
          const next = [...prev];
          next[i] = false;
          return next;
        });
        if (i === CANDLE_COUNT - 1) {
          particlesRef.current?.burst(0.5, 0.42);
        }
      }, i * 140);
    }
  }, [allCandlesOut, isBlowingSeq, stopMic]);

  const startMicrophoneBlow = async () => {
    if (micActive || allCandlesOut || isBlowingSeq) return;
    setMicError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError("Microphone unavailable — use the Blow Candles button.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      micCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);

      let blowFrames = 0;
      const detectBlow = () => {
        analyser.getByteFrequencyData(data);
        // Breath noise concentrates energy across lower-mid bins
        let sum = 0;
        const binCount = Math.min(48, data.length);
        for (let i = 0; i < binCount; i++) {
          sum += data[i];
        }
        const avg = sum / binCount;

        if (avg > 42) {
          blowFrames += 1;
          if (blowFrames >= 6) {
            extinguishCandles();
            return;
          }
        } else {
          blowFrames = Math.max(0, blowFrames - 1);
        }

        micRafRef.current = requestAnimationFrame(detectBlow);
      };

      micRafRef.current = requestAnimationFrame(detectBlow);
    } catch {
      setMicError("Microphone access denied — tap Blow Candles below.");
      stopMic();
    }
  };

  const handleCutComplete = useCallback(() => {
    if (isCut) return;
    setIsCut(true);
    setCutProgress(1);
    particlesRef.current?.burst(0.5, 0.45);
    void play();
  }, [isCut, play]);

  useEffect(() => {
    if ((!allCandlesOut && !isCut) || !celebrationRef.current) return;
    if (prefersReducedMotion()) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.from(celebrationRef.current?.children ?? [], {
        y: 22,
        opacity: 0,
        duration: 0.95,
        stagger: 0.14,
        ease: "power3.out",
      });
    }, celebrationRef);

    return () => ctx.revert();
  }, [allCandlesOut, isCut]);

  return (
    <section
      id="birthday-cake-hero"
      className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-x-clip px-6 pt-20 pb-10 md:px-10"
      style={{
        background:
          "radial-gradient(ellipse 85% 65% at 50% 44%, #10251F 0%, #0b1c17 55%, #091510 100%)",
      }}
    >
      {/* Subtle Ambient Emerald Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 25%, rgba(29, 77, 62, 0.34) 0%, transparent 70%), radial-gradient(ellipse 60% 45% at 50% 85%, rgba(9, 21, 16, 0.85) 0%, transparent 75%)",
        }}
      />

      {/* Subtle Warm Spotlight Behind Cake */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle 340px at 50% 54%, rgba(201, 168, 120, 0.22) 0%, rgba(201, 168, 120, 0.08) 42%, transparent 72%)",
        }}
      />

      {/* Bottom Cinematic Fade into Next Chapter */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[#09090D]"
      />
      {/* Golden Particles Overlay */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <GoldenParticles
          ref={particlesRef}
          density={allCandlesOut || isCut ? "high" : "low"}
        />
      </div>

      {/* Cute Hand-Drawn Celebration Characters Around the Cake */}
      <CakeCelebrationDoodles allCandlesOut={allCandlesOut} isCut={isCut} />

      {/* Top Editorial Header */}
      <div className="relative z-20 flex flex-col items-center text-center">
        <p className="text-[11px] font-medium tracking-[0.32em] uppercase text-[#C9A878]/85">
          17 December &middot; Celebration
        </p>

        {!allCandlesOut && !isCut ? (
          <div className="mt-3 space-y-2">
            <h1 className="font-editorial text-4xl font-light italic text-[#F0E8DE] sm:text-5xl md:text-6xl">
              Make a wish,{" "}
              <span className="text-[#C9A878]">Rudraa...</span>
            </h1>
            <p className="metallic-gold-text text-xs font-semibold tracking-[0.34em] uppercase drop-shadow-[0_0_14px_rgba(201,168,120,0.45)] sm:text-sm">
              BLOW THE CANDLES
            </p>
          </div>
        ) : (
          <div ref={celebrationRef} className="mt-3 space-y-2.5">
            <h1 className="metallic-gold-text font-editorial text-4xl font-normal tracking-[0.06em] sm:text-6xl md:text-7xl">
              HAPPY BIRTHDAY, RUDRAA
            </h1>
            <p className="mx-auto max-w-xl font-editorial text-lg italic text-[#F0E8DE]/85 sm:text-xl">
              {!isCut
                ? knifePicked
                  ? "Drag downward across the cake to slice."
                  : "Now pick up the knife beside the cake and cut your birthday cake."
                : "A whole universe of love, memories and little surprises is waiting for you."}
            </p>
          </div>
        )}
      </div>

      {/* 3D Cake Stage */}
      <div className="relative z-20 my-2 h-[420px] w-full max-w-4xl sm:h-[490px] md:h-[540px]">
        <BirthdayCakeScene
          isCut={isCut}
          knifePicked={knifePicked}
          candlesLit={candlesLit}
          onPickKnife={() => setKnifePicked(true)}
          onCutProgress={setCutProgress}
          onCutComplete={handleCutComplete}
        />

        {/* Slice Progress Pill while dragging */}
        {knifePicked && !isCut && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#C9A878]/30 bg-[#091510]/85 px-4 py-1.5 backdrop-blur-md">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#C9A878]">
              Slicing
            </span>
            <div className="h-1 w-24 overflow-hidden rounded-full bg-[#C9A878]/20">
              <div
                className="h-full bg-[#C9A878] transition-all duration-75"
                style={{ width: `${Math.round(cutProgress * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Interactive Controls / Scroll Cue */}
      <div className="relative z-20 flex flex-col items-center gap-3">
        {!allCandlesOut && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void startMicrophoneBlow()}
              disabled={isBlowingSeq}
              className={`flex items-center gap-2 rounded-full border px-5 py-2 text-[11px] tracking-[0.18em] uppercase backdrop-blur-md transition-all ${
                micActive
                  ? "border-[#C9A878] bg-[#C9A878]/20 text-[#F0E8DE] shadow-[0_0_20px_rgba(201,168,120,0.35)]"
                  : "border-[#C9A878]/35 bg-[#091510]/80 text-[#C9A878] hover:border-[#C9A878]"
              }`}
            >
              <Mic className="h-3.5 w-3.5" />
              <span>
                {micActive ? "Listening — Blow Now" : "Use Microphone"}
              </span>
            </button>

            <button
              type="button"
              onClick={extinguishCandles}
              disabled={isBlowingSeq}
              className="flex items-center gap-2 rounded-full bg-[#C9A878] px-5 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#091510] transition-all hover:bg-[#dfc092] disabled:opacity-60"
            >
              <Wind className="h-3.5 w-3.5" />
              <span>Blow Candles</span>
            </button>
          </div>
        )}

        {micError && !allCandlesOut && (
          <p className="text-[11px] text-[#C9A878]/90">{micError}</p>
        )}

        {!isCut ? (
          <button
            type="button"
            onClick={handleCutComplete}
            className="flex items-center gap-2 rounded-full border border-[#C9A878]/30 bg-[#091510]/80 px-5 py-2 text-[11px] tracking-[0.2em] uppercase text-[#C9A878]/90 backdrop-blur-md transition-all hover:border-[#C9A878] hover:bg-[#C9A878]/10"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{knifePicked ? "Complete Slice" : "Slice the Cake"}</span>
          </button>
        ) : (
          <a
            href="#a-universe-called-rudraa"
            className="group flex flex-col items-center gap-2 text-[#C9A878]/85 transition-colors hover:text-[#C9A878]"
          >
            <span className="text-[11px] tracking-[0.26em] uppercase">
              Enter Your Universe
            </span>
            <ChevronDown className="h-5 w-5 animate-bounce" />
          </a>
        )}
      </div>
    </section>
  );
}
