"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/gsap";

interface VintageEnvelopeProps {
  onOpened: () => void;
}

function playSubtlePaperSound() {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const bufferSize = ctx.sampleRate * 0.28;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35)) * 0.08;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1400;

    source.connect(filter);
    filter.connect(ctx.destination);
    source.start();
    source.onended = () => {
      void ctx.close();
    };
  } catch {
    // Audio feedback is optional
  }
}

export function VintageEnvelope({ onOpened }: VintageEnvelopeProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const sealLeftRef = useRef<HTMLDivElement | null>(null);
  const sealRightRef = useRef<HTMLDivElement | null>(null);
  const emergingLetterRef = useRef<HTMLDivElement | null>(null);

  const [pullProgress, setPullProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  const startPointRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const completedRef = useRef(false);

  const triggerOpenSequence = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setIsOpening(true);
    setIsDragging(false);
    playSubtlePaperSound();

    if (prefersReducedMotion()) {
      onOpened();
      return;
    }

    ensureGsapRegistered();
    const tl = gsap.timeline({
      onComplete: onOpened,
    });

    // 1. Wax seal cracks & separates
    tl.to(sealLeftRef.current, {
      x: -18,
      y: 8,
      rotation: -24,
      opacity: 0,
      duration: 0.55,
      ease: "power2.out",
    });
    tl.to(
      sealRightRef.current,
      {
        x: 18,
        y: 10,
        rotation: 26,
        opacity: 0,
        duration: 0.55,
        ease: "power2.out",
      },
      "<"
    );

    // 2. Top envelope flap unfolds open
    tl.to(
      flapRef.current,
      {
        rotateX: 165,
        duration: 0.9,
        ease: "power3.inOut",
      },
      "-=0.25"
    );

    // 3. Folded parchment letter emerges & expands
    tl.to(
      emergingLetterRef.current,
      {
        y: -75,
        opacity: 1,
        scale: 1.06,
        duration: 0.85,
        ease: "power3.out",
      },
      "-=0.35"
    );

    // 4. Fade envelope into full multi-page parchment view
    tl.to(wrapperRef.current, {
      opacity: 0,
      scale: 1.04,
      duration: 0.55,
      ease: "power2.inOut",
    });
  }, [onOpened]);

  const handleThreadPointerDown = (e: React.PointerEvent) => {
    if (isOpening || completedRef.current) return;
    e.preventDefault();
    setIsDragging(true);
    startPointRef.current = { x: e.clientX, y: e.clientY };
  };

  useEffect(() => {
    if (!isDragging) return;

    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - startPointRef.current.x;
      const dy = e.clientY - startPointRef.current.y;
      const distance = Math.hypot(dx, dy);
      // Support dragging downward, rightward, or diagonally
      const ratio = Math.max(0, Math.min(1, distance / 110));
      setPullProgress(ratio);

      if (ratio >= 0.78) {
        triggerOpenSequence();
      }
    };

    const onUp = () => {
      if (!completedRef.current) {
        setIsDragging(false);
        setPullProgress(0);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [isDragging, triggerOpenSequence]);

  const threadStretchPx = 56 + pullProgress * 72;

  return (
    <div
      ref={wrapperRef}
      className="relative mx-auto flex w-full max-w-lg flex-col items-center px-4 py-6 text-center"
    >
      <p className="font-editorial text-2xl italic text-[#F0E8DE]/90 sm:text-3xl">
        A letter I have been waiting to give you...
      </p>
      <p className="mt-2 text-xs tracking-[0.2em] uppercase text-[#C9A878]/85">
        Pull the thread to open your letter.
      </p>

      {/* Vintage Envelope Stage */}
      <div className="perspective-stage relative mt-10 flex w-full max-w-[380px] flex-col items-center">
        {/* Emerging Folded Parchment Preview */}
        <div
          ref={emergingLetterRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-4 z-10 h-40 w-[84%] rounded-sm border border-[#cbb794] bg-gradient-to-b from-[#f3e7cf] to-[#e4d2b2] opacity-0 shadow-lg"
        />

        {/* Envelope Body */}
        <div
          className="preserve-3d relative h-56 w-full rounded-sm border border-[#c8b28d]/50 shadow-[0_28px_70px_rgba(0,0,0,0.8)] sm:h-64"
          style={{
            background:
              "linear-gradient(155deg, #efe1c6 0%, #e1cda9 52%, #d3bc94 100%)",
          }}
        >
          {/* Subtle paper grain */}
          <div className="film-grain pointer-events-none absolute inset-0 opacity-20 mix-blend-multiply" />

          {/* Diagonal inner envelope pocket seams */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              background:
                "linear-gradient(to top right, transparent 49.5%, #8b6f47 50%, transparent 50.5%), linear-gradient(to top left, transparent 49.5%, #8b6f47 50%, transparent 50.5%)",
            }}
          />

          {/* Top Hinged Flap */}
          <div
            ref={flapRef}
            className="preserve-3d absolute top-0 left-0 z-20 h-32 w-full origin-top"
            style={{
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              background:
                "linear-gradient(180deg, #f3e6ce 0%, #dfc9a2 100%)",
              boxShadow: "0 6px 16px rgba(58,38,24,0.18)",
            }}
          />

          {/* Red Wax Seal (Split in two halves for cracking animation) */}
          <div className="absolute top-[104px] left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 sm:top-[116px]">
            <div className="relative flex items-center justify-center">
              {/* Left Half */}
              <div
                ref={sealLeftRef}
                className="h-12 w-6 rounded-l-full border-y border-l border-[#591015] bg-gradient-to-br from-[#a3252c] to-[#6e1419] shadow-lg"
              />
              {/* Right Half */}
              <div
                ref={sealRightRef}
                className="h-12 w-6 rounded-r-full border-y border-r border-[#591015] bg-gradient-to-bl from-[#9a2229] to-[#631116] shadow-lg"
              />
              {/* Embossed Heart Crest */}
              {!isOpening && (
                <svg
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute h-5 w-5 fill-[#d8898d]/75"
                  aria-hidden="true"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              )}
            </div>
          </div>

          {/* Draggable Red Silk Thread */}
          <div
            onPointerDown={handleThreadPointerDown}
            role="slider"
            aria-label="Pull the red silk thread to open the envelope"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pullProgress * 100)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                triggerOpenSequence();
              }
            }}
            className="group absolute top-[116px] left-1/2 z-40 flex -translate-x-1/2 cursor-grab touch-none flex-col items-center active:cursor-grabbing sm:top-[128px]"
          >
            {/* Silk strand */}
            <div
              className="w-[2.5px] rounded-full bg-gradient-to-b from-[#8b1e24] via-[#b82830] to-[#7a171c] shadow-[0_2px_8px_rgba(139,30,36,0.5)] transition-[height] duration-75"
              style={{ height: `${threadStretchPx}px` }}
            />
            {/* Tactile Silk Knot Handle */}
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A878]/60 bg-[#8b1e24] text-[9px] font-semibold tracking-widest uppercase text-[#F0E8DE] shadow-[0_6px_18px_rgba(0,0,0,0.5)] transition-transform group-hover:scale-110">
              Pull
            </div>
          </div>
        </div>
      </div>

      {/* Drag progress indicator */}
      <div className="mt-20 flex flex-col items-center gap-2">
        <div className="h-1 w-32 overflow-hidden rounded-full bg-[#C9A878]/15">
          <div
            className="h-full bg-[#b82830] transition-all duration-75"
            style={{ width: `${Math.round(pullProgress * 100)}%` }}
          />
        </div>
        <span className="text-[11px] text-[#85818A]">
          Drag the red silk thread downward to break the wax seal
        </span>
      </div>
    </div>
  );
}
