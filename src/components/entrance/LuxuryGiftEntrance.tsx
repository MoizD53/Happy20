"use client";

import dynamic from "next/dynamic";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/gsap";
import { GoldenParticles } from "@/components/atmosphere/GoldenParticles";
import type { GiftBox3DHandle } from "@/components/entrance/GiftBox3D";

const GiftBox3D = dynamic(
  () => import("@/components/entrance/GiftBox3D").then((m) => m.GiftBox3D),
  { ssr: false }
);

interface LuxuryGiftEntranceProps {
  onUnlocked: () => void;
}

const BOKEH_LIGHTS = [
  { pos: "left-[7%] top-[18%]", size: "h-24 w-24 sm:h-32 sm:w-32", blur: "blur-2xl", color: "rgba(201,168,120,0.22)", delay: "0s", dur: "8s" },
  { pos: "right-[9%] top-[14%]", size: "h-20 w-20 sm:h-28 sm:w-28", blur: "blur-2xl", color: "rgba(229,207,164,0.18)", delay: "2.1s", dur: "7.2s" },
  { pos: "left-[14%] top-[46%]", size: "h-12 w-12 sm:h-16 sm:w-16", blur: "blur-xl", color: "rgba(201,168,120,0.26)", delay: "1.2s", dur: "6.4s" },
  { pos: "right-[13%] top-[44%]", size: "h-14 w-14 sm:h-20 sm:w-20", blur: "blur-xl", color: "rgba(243,226,195,0.20)", delay: "3.4s", dur: "7.8s" },
  { pos: "left-[8%] bottom-[22%]", size: "h-28 w-28 sm:h-36 sm:w-36", blur: "blur-3xl", color: "rgba(168,120,128,0.20)", delay: "0.7s", dur: "9s" },
  { pos: "right-[10%] bottom-[20%]", size: "h-24 w-24 sm:h-32 sm:w-32", blur: "blur-3xl", color: "rgba(201,168,120,0.20)", delay: "2.8s", dur: "8.4s" },
  { pos: "left-[24%] top-[24%]", size: "h-7 w-7 sm:h-9 sm:w-9", blur: "blur-md", color: "rgba(243,226,195,0.34)", delay: "4.1s", dur: "5.8s" },
  { pos: "right-[25%] top-[28%]", size: "h-6 w-6 sm:h-8 sm:w-8", blur: "blur-md", color: "rgba(201,168,120,0.32)", delay: "1.6s", dur: "6.2s" },
  { pos: "left-[22%] bottom-[28%]", size: "h-8 w-8 sm:h-10 sm:w-10", blur: "blur-lg", color: "rgba(229,207,164,0.26)", delay: "3.0s", dur: "7.1s" },
  { pos: "right-[22%] bottom-[30%]", size: "h-7 w-7 sm:h-9 sm:w-9", blur: "blur-lg", color: "rgba(201,168,120,0.28)", delay: "0.4s", dur: "6.6s" },
];

const SHIMMER_STARS = [
  { pos: "left-[16%] top-[14%]", size: "h-2.5 w-2.5", delay: "0.4s" },
  { pos: "right-[18%] top-[19%]", size: "h-2 w-2", delay: "1.8s" },
  { pos: "left-[10%] top-[34%]", size: "h-2 w-2", delay: "2.9s" },
  { pos: "right-[11%] top-[36%]", size: "h-2.5 w-2.5", delay: "0.9s" },
  { pos: "left-[29%] top-[16%]", size: "h-1.5 w-1.5", delay: "3.5s" },
  { pos: "right-[30%] top-[15%]", size: "h-1.5 w-1.5", delay: "2.2s" },
  { pos: "left-[18%] bottom-[16%]", size: "h-2 w-2", delay: "1.3s" },
  { pos: "right-[17%] bottom-[15%]", size: "h-2 w-2", delay: "4.0s" },
];

export function LuxuryGiftEntrance({ onUnlocked }: LuxuryGiftEntranceProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const giftBoxRef = useRef<GiftBox3DHandle | null>(null);
  const formWrapperRef = useRef<HTMLDivElement | null>(null);
  const introTextRef = useRef<HTMLDivElement | null>(null);

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  // Lock body scroll while entrance is active
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Initial entrance illumination
  useEffect(() => {
    ensureGsapRegistered();
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stageRef.current,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 1.4, ease: "power3.out", delay: 0.2 }
      );
      gsap.fromTo(
        introTextRef.current?.children ?? [],
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          stagger: 0.18,
          ease: "power3.out",
          delay: 0.55,
        }
      );
      gsap.fromTo(
        formWrapperRef.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.9, ease: "power2.out", delay: 0.95 }
      );
    }, overlayRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const triggerErrorShake = () => {
    if (!formWrapperRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      formWrapperRef.current,
      { x: -8 },
      {
        x: 0,
        duration: 0.45,
        ease: "elastic.out(1, 0.3)",
      }
    );
  };

  const runGrandOpening = () => {
    setIsOpening(true);

    if (prefersReducedMotion()) {
      gsap.to(overlayRef.current, {
        opacity: 0,
        duration: 0.7,
        ease: "power2.out",
        onComplete: onUnlocked,
      });
      return;
    }

    // Fade out prompt & form cleanly, then run 3D box opening
    gsap.to([introTextRef.current, formWrapperRef.current], {
      opacity: 0,
      y: -12,
      duration: 0.45,
      delay: 0.75,
      ease: "power2.in",
    });

    if (giftBoxRef.current) {
      giftBoxRef.current.triggerOpen(() => {
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.65,
          ease: "power2.out",
          onComplete: onUnlocked,
        });
      });
    } else {
      gsap.to(overlayRef.current, {
        opacity: 0,
        duration: 0.8,
        delay: 1.0,
        onComplete: onUnlocked,
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isChecking || isOpening) return;

    const trimmed = code.trim();
    if (!trimmed) {
      setError("Please enter your birthday code.");
      triggerErrorShake();
      return;
    }

    setIsChecking(true);
    setError(null);

    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });

      const data = (await res.json()) as { unlocked?: boolean; message?: string };
      if (!res.ok || !data.unlocked) {
        setError(
          data.message ??
            "Hmm... that's not quite it. Try again, birthday girl."
        );
        triggerErrorShake();
        setIsChecking(false);
        return;
      }

      setSuccessMessage("You remembered. Now open your little surprise.");
      setIsChecking(false);
      runGrandOpening();
    } catch {
      setError("Unable to verify right now. Please try again.");
      triggerErrorShake();
      setIsChecking(false);
    }
  };

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Unlock Rudraa's Midnight Archive"
      className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-[#09090D] px-6 py-8"
    >
      {/* Deep Midnight-Black & Dark Burgundy Studio Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 68% at 50% 45%, rgba(56, 20, 34, 0.56) 0%, rgba(28, 12, 22, 0.72) 44%, rgba(9, 9, 13, 0.96) 76%, #050508 100%)",
        }}
      />

      {/* Subtle Warm Ambient Light Beams Behind Gift Box */}
      <div
        aria-hidden="true"
        className="entrance-light-breathe pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className="h-[110vh] w-[52vw] min-w-[340px] -rotate-[14deg] blur-3xl"
          style={{
            background:
              "linear-gradient(180deg, rgba(229, 207, 164, 0.10) 0%, rgba(201, 168, 120, 0.06) 42%, transparent 78%)",
          }}
        />
        <div
          className="absolute h-[105vh] w-[42vw] min-w-[280px] rotate-[16deg] blur-3xl"
          style={{
            background:
              "linear-gradient(180deg, rgba(201, 168, 120, 0.08) 0%, rgba(168, 120, 128, 0.04) 45%, transparent 76%)",
          }}
        />
      </div>

      {/* Central Champagne-Gold Halo & Soft Illuminated Floor Glow Beneath Gift Box */}
      <div
        aria-hidden="true"
        className="entrance-light-breathe pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 46% 36% at 50% 48%, rgba(201, 168, 120, 0.14) 0%, rgba(229, 207, 164, 0.05) 45%, transparent 75%), radial-gradient(ellipse 56% 18% at 50% 66%, rgba(201, 168, 120, 0.13) 0%, rgba(56, 20, 34, 0.18) 46%, transparent 78%)",
        }}
      />

      {/* Layered Depth Golden Bokeh Lights */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {BOKEH_LIGHTS.map((b, i) => (
          <div
            key={i}
            style={{
              background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
              animationDelay: b.delay,
              animationDuration: b.dur,
            }}
            className={`entrance-bokeh absolute rounded-full ${b.pos} ${b.size} ${b.blur}`}
          />
        ))}
      </div>

      {/* Tiny Shimmering Champagne-Gold Stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SHIMMER_STARS.map((s, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            style={{ animationDelay: s.delay }}
            className={`entrance-star absolute text-[#E5CFA4] ${s.pos} ${s.size}`}
            fill="currentColor"
          >
            <path d="M12 1 L14.2 9.8 L23 12 L14.2 14.2 L12 23 L9.8 14.2 L1 12 L9.8 9.8 Z" />
          </svg>
        ))}
      </div>

      {/* Delicate Floating Golden Dust Particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-65">
        <GoldenParticles density="low" />
      </div>

      {/* Barely Visible Champagne-Gold Outer Edge Framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-2xl border border-[#C9A878]/[0.09] sm:inset-6 sm:rounded-3xl"
      >
        <span className="absolute top-0 left-0 h-5 w-5 rounded-tl-2xl border-t border-l border-[#C9A878]/25 sm:rounded-tl-3xl" />
        <span className="absolute top-0 right-0 h-5 w-5 rounded-tr-2xl border-t border-r border-[#C9A878]/25 sm:rounded-tr-3xl" />
        <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-2xl border-b border-l border-[#C9A878]/25 sm:rounded-bl-3xl" />
        <span className="absolute bottom-0 right-0 h-5 w-5 rounded-br-2xl border-b border-r border-[#C9A878]/25 sm:rounded-br-3xl" />
      </div>

      {/* Subtle Velvet-Like Studio Texture */}
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none absolute inset-0 opacity-[0.028] mix-blend-overlay"
      />

      {/* Full-Screen 3D Luxury Studio, Balloons & Gift Box */}
      <div
        ref={stageRef}
        className="pointer-events-auto absolute inset-0 z-10"
      >
        <GiftBox3D ref={giftBoxRef} />
      </div>

      {/* Main Content Overlay (Top Heading + Bottom Passcode Form) */}
      <div className="pointer-events-none relative z-20 flex h-full w-full max-w-2xl flex-col items-center justify-between py-6 text-center sm:py-10">
        {/* Editorial Intro */}
        <div ref={introTextRef} className="space-y-2.5 pt-2 sm:pt-4">
          <h1 className="font-editorial text-3xl font-light leading-tight text-[#F0E8DE] sm:text-4xl md:text-5xl">
            What&apos;s the date the world got a{" "}
            <span className="italic text-[#C9A878]">little more beautiful?</span>
          </h1>
        </div>

        {/* Clear Center Space for 3D Gift Box */}
        <div className="h-64 sm:h-72 md:h-80" aria-hidden="true" />

        {/* Luxurious Passcode Unlock Form */}
        <div ref={formWrapperRef} className="pointer-events-auto w-full max-w-sm pb-2 sm:pb-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="glass-midnight flex items-center rounded-full p-1.5 transition-colors focus-within:border-[#C9A878]/55">
              <input
                id="birthday-passcode"
                aria-label="Enter your special birthday code"
                type="password"
                inputMode="numeric"
                maxLength={8}
                autoComplete="off"
                placeholder="DDMMYYYY"
                value={code}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 8);
                  setCode(digitsOnly);
                  if (error) setError(null);
                }}
                disabled={isChecking || isOpening}
                className="w-full bg-transparent px-4 py-2 text-center text-sm tracking-[0.35em] text-[#F0E8DE] placeholder:tracking-[0.25em] placeholder:text-[#85818A]/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isChecking || isOpening}
                aria-label="Unlock the gift box"
                className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-[#C9A878] px-5 text-xs font-semibold tracking-[0.16em] uppercase text-[#09090D] transition-all hover:bg-[#dec092] disabled:opacity-60"
              >
                <span>{isChecking ? "Opening" : "Unlock"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="min-h-[22px]">
              {successMessage ? (
                <p className="font-editorial text-base italic tracking-wide text-[#C9A878]">
                  {successMessage}
                </p>
              ) : error ? (
                <p className="text-xs tracking-wide text-[#A87880]">{error}</p>
              ) : (
                <p className="text-[11px] text-[#85818A]/70">
                  A private key known only to you.
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
