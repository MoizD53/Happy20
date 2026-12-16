"use client";

import { useEffect, useRef } from "react";
import { CHAPTERS } from "@/lib/chapters";
import {
  ensureGsapRegistered,
  gsap,
  isMobileViewport,
  prefersReducedMotion,
} from "@/lib/gsap";
import { ChapterTransition } from "@/components/chapters/ChapterTransition";
import { GoldenParticles } from "@/components/atmosphere/GoldenParticles";

const HEADING_LINES = [
  { text: "Of all the stars in the universe,", accent: false },
  { text: "my favourite will always be you.", accent: true },
];

const WHISPER_WORDS = [
  {
    text: "always",
    className: "left-[2%] top-[10%] sm:left-[4%] sm:top-[12%]",
    delay: "0s",
  },
  {
    text: "my favourite",
    className: "right-[2%] top-[18%] sm:right-[0%] sm:top-[20%]",
    delay: "6s",
  },
  {
    text: "you",
    className: "bottom-[10%] left-[10%] sm:bottom-[12%] sm:left-[12%]",
    delay: "12s",
  },
];

const AMBIENT_STARS = [
  { cx: 34, cy: 62, r: 1.3, delay: "0s" },
  { cx: 282, cy: 54, r: 1.6, delay: "1.4s" },
  { cx: 294, cy: 236, r: 1.2, delay: "2.6s" },
  { cx: 42, cy: 254, r: 1.5, delay: "0.9s" },
  { cx: 162, cy: 14, r: 1.4, delay: "2.1s" },
  { cx: 214, cy: 296, r: 1.1, delay: "3.3s" },
];

export function UniverseChapter() {
  const chapter = CHAPTERS[1]; // 02. A Universe Called Rudraa
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textColRef = useRef<HTMLDivElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement | null>(null);
  const headingGlowRef = useRef<HTMLDivElement | null>(null);
  const paragraphRef = useRef<HTMLParagraphElement | null>(null);
  const closingRef = useRef<HTMLParagraphElement | null>(null);
  const visualWrapRef = useRef<HTMLDivElement | null>(null);
  const orbitRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) return;

    ensureGsapRegistered();
    const mobile = isMobileViewport();

    const ctx = gsap.context(() => {
      // Staggered editorial entrance when entering viewport
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: textColRef.current ?? container,
          start: "top 78%",
          once: true,
        },
      });

      if (eyebrowRef.current) {
        tl.from(eyebrowRef.current, {
          y: 16,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
        });
      }

      if (textColRef.current) {
        const wordSpans = textColRef.current.querySelectorAll(".reveal-word");
        if (wordSpans.length > 0) {
          tl.from(
            wordSpans,
            {
              y: 26,
              opacity: 0,
              duration: 0.85,
              stagger: 0.05,
              ease: "power3.out",
            },
            "-=0.45"
          );
        }
      }

      if (paragraphRef.current) {
        tl.from(
          paragraphRef.current,
          {
            y: 20,
            opacity: 0,
            duration: 0.85,
            ease: "power3.out",
          },
          "-=0.4"
        );
      }

      if (closingRef.current) {
        tl.from(
          closingRef.current,
          {
            y: 18,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
          },
          "-=0.45"
        );
      }

      if (visualWrapRef.current) {
        gsap.from(visualWrapRef.current, {
          opacity: 0,
          scale: 0.94,
          duration: 1.25,
          ease: "power3.out",
          scrollTrigger: {
            trigger: visualWrapRef.current,
            start: "top 82%",
            once: true,
          },
        });
      }

      // Celestial SVG orbit rotation on scroll
      if (orbitRef.current) {
        gsap.to(orbitRef.current, {
          rotation: 42,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          },
        });
      }

      // Subtle desktop parallax on visual & heading glow
      if (!mobile) {
        if (visualWrapRef.current) {
          gsap.to(visualWrapRef.current, {
            y: -22,
            ease: "none",
            scrollTrigger: {
              trigger: container,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
            },
          });
        }

        if (headingGlowRef.current) {
          gsap.to(headingGlowRef.current, {
            y: 24,
            ease: "none",
            scrollTrigger: {
              trigger: container,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.3,
            },
          });
        }
      }
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <ChapterTransition
      chapter={chapter}
      className="bg-gradient-to-b from-[#070C18] via-[#0E172B] to-[#070C18]"
    >
      <div
        ref={containerRef}
        className="relative mx-auto max-w-6xl overflow-x-clip px-6 md:px-10"
      >
        {/* Subtle Midnight Navy Surface Depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_45%,rgba(23,36,66,0.48)_0%,transparent_72%)]"
        />

        {/* Ambient Champagne-Gold Particle Layer */}
        <div className="pointer-events-none absolute -top-16 right-0 left-0 h-[520px] opacity-60">
          <GoldenParticles density="low" />
        </div>

        {/* Two-Column Romantic Experience */}
        <div className="relative grid items-center gap-10 py-4 sm:gap-12 lg:grid-cols-12 lg:gap-14 lg:py-10">
          {/* Left Column: Love-Letter Confession */}
          <div ref={textColRef} className="relative space-y-7 lg:col-span-7">
            {/* Delicate Golden Light Behind Main Heading */}
            <div
              ref={headingGlowRef}
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -left-12 h-72 w-80 rounded-full bg-[radial-gradient(circle,rgba(214,184,132,0.16)_0%,rgba(232,212,176,0.06)_42%,transparent_72%)] blur-2xl sm:h-80 sm:w-[440px]"
            />

            {/* Eyebrow */}
            <div
              ref={eyebrowRef}
              className="relative flex items-center gap-3.5"
            >
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-r from-[#D6B884] to-transparent"
              />
              <span className="font-body text-[11px] font-medium tracking-[0.28em] uppercase text-[#D6B884] sm:text-xs">
                A LITTLE UNIVERSE, MADE FOR YOU
              </span>
            </div>

            {/* Main Heading */}
            <h3 className="relative space-y-1.5 font-editorial text-[2.15rem] font-light leading-[1.16] tracking-[-0.01em] text-[#F1F5F9] sm:text-5xl lg:text-[3.35rem]">
              {HEADING_LINES.map((line, lineIdx) => (
                <span key={lineIdx} className="block">
                  {line.text.split(" ").map((word, wIdx) => {
                    const highlightWord =
                      line.accent &&
                      (word.startsWith("always") ||
                        word.startsWith("be") ||
                        word.startsWith("you"));
                    return (
                      <span
                        key={`${lineIdx}-${wIdx}`}
                        className={`reveal-word mr-[0.26em] inline-block ${
                          highlightWord
                            ? "italic text-[#E8D4B0]"
                            : "text-[#F1F5F9]"
                        }`}
                      >
                        {word}
                      </span>
                    );
                  })}
                </span>
              ))}
            </h3>

            {/* Supporting Paragraph */}
            <p
              ref={paragraphRef}
              className="font-body relative max-w-xl text-sm leading-[1.85] text-[#A8B1C2] sm:text-[15px] md:text-base"
            >
              Somehow, in this endless universe, life brought me to you. And
              somewhere between your smile, your little habits, and all our
              countless moments, you became my favourite part of every day.
            </p>

            {/* Handwritten Closing Line */}
            <p
              ref={closingRef}
              className="font-handwritten relative pt-1 text-[1.75rem] leading-[1.35] text-[#E8D4B0] drop-shadow-[0_0_18px_rgba(214,184,132,0.2)] sm:text-[2.1rem]"
            >
              If I had to find you in a thousand lifetimes, I&apos;d look for
              you every single time.
            </p>
          </div>

          {/* Right Column: Celestial Orbital Visual */}
          <div className="relative flex items-center justify-center lg:col-span-5">
            <div
              ref={visualWrapRef}
              className="relative flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80 lg:h-[390px] lg:w-[390px]"
            >
              {/* Soft Celestial Midnight & Champagne Glow */}
              <div
                aria-hidden="true"
                className="absolute inset-6 rounded-full bg-[#172442]/80 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="absolute inset-16 rounded-full bg-[radial-gradient(circle,rgba(214,184,132,0.22)_0%,rgba(232,212,176,0.06)_50%,transparent_75%)] blur-2xl"
              />

              {/* Subtle Occasional Handwritten Words */}
              {WHISPER_WORDS.map((word) => (
                <span
                  key={word.text}
                  aria-hidden="true"
                  style={{ animationDelay: word.delay }}
                  className={`font-handwritten universe-whisper pointer-events-none absolute select-none text-xl text-[#E8D4B0]/85 drop-shadow-[0_0_12px_rgba(214,184,132,0.3)] sm:text-2xl ${word.className}`}
                >
                  {word.text}
                </span>
              ))}

              {/* Celestial Orbital Rings & Travelling Stars */}
              <svg
                ref={orbitRef}
                viewBox="0 0 320 320"
                className="h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="universe-heart-fill" cx="50%" cy="42%" r="60%">
                    <stop offset="0%" stopColor="rgba(232,212,176,0.26)" />
                    <stop offset="65%" stopColor="rgba(214,184,132,0.10)" />
                    <stop offset="100%" stopColor="rgba(214,184,132,0.03)" />
                  </radialGradient>

                  <linearGradient id="universe-heart-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#E8D4B0" />
                    <stop offset="50%" stopColor="#D6B884" />
                    <stop offset="100%" stopColor="#E8D4B0" />
                  </linearGradient>

                  <radialGradient id="universe-star-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#F1F5F9" stopOpacity="1" />
                    <stop offset="40%" stopColor="#E8D4B0" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#D6B884" stopOpacity="0" />
                  </radialGradient>

                  <filter id="universe-soft-glow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Ambient twinkling micro-stars */}
                {AMBIENT_STARS.map((star, idx) => (
                  <circle
                    key={idx}
                    cx={star.cx}
                    cy={star.cy}
                    r={star.r}
                    fill="#E8D4B0"
                    className="universe-twinkle"
                    style={{
                      transformOrigin: `${star.cx}px ${star.cy}px`,
                      animationDelay: star.delay,
                    }}
                  />
                ))}

                {/* Delicate Concentric & Tilted Orbital Rings */}
                <circle
                  cx="160"
                  cy="160"
                  r="142"
                  fill="none"
                  stroke="rgba(214,184,132,0.24)"
                  strokeWidth="0.9"
                  strokeDasharray="2 7"
                />
                <circle
                  cx="160"
                  cy="160"
                  r="114"
                  fill="none"
                  stroke="rgba(232,212,176,0.2)"
                  strokeWidth="0.85"
                />
                <circle
                  cx="160"
                  cy="160"
                  r="82"
                  fill="none"
                  stroke="rgba(214,184,132,0.28)"
                  strokeWidth="0.8"
                  strokeDasharray="1 5"
                />

                <ellipse
                  cx="160"
                  cy="160"
                  rx="144"
                  ry="54"
                  transform="rotate(-24 160 160)"
                  fill="none"
                  stroke="rgba(214,184,132,0.34)"
                  strokeWidth="0.9"
                />
                <ellipse
                  cx="160"
                  cy="160"
                  rx="126"
                  ry="44"
                  transform="rotate(32 160 160)"
                  fill="none"
                  stroke="rgba(232,212,176,0.22)"
                  strokeWidth="0.85"
                />

                {/* Travelling Glowing Stars on Circular Orbits */}
                <g transform="translate(160 160)">
                  <g className="universe-orbit-slow">
                    <circle cx="142" cy="0" r="6" fill="url(#universe-star-glow)" />
                    <circle cx="142" cy="0" r="2.1" fill="#F1F5F9" />
                    <circle cx="-142" cy="0" r="4.5" fill="url(#universe-star-glow)" />
                    <circle cx="-142" cy="0" r="1.5" fill="#D6B884" />
                  </g>
                </g>

                <g transform="translate(160 160)">
                  <g className="universe-orbit-medium">
                    <circle cx="0" cy="-114" r="5.5" fill="url(#universe-star-glow)" />
                    <circle cx="0" cy="-114" r="1.9" fill="#E8D4B0" />
                  </g>
                </g>

                {/* Travelling Glowing Stars on Tilted Elliptical Orbits */}
                <g transform="translate(160 160) rotate(-24) scale(1 0.375)">
                  <g className="universe-orbit-inner">
                    <circle cx="144" cy="0" r="7" fill="url(#universe-star-glow)" />
                    <circle cx="144" cy="0" r="2.3" fill="#F1F5F9" />
                  </g>
                </g>

                <g transform="translate(160 160) rotate(32) scale(1 0.349)">
                  <g className="universe-orbit-medium">
                    <circle cx="-126" cy="0" r="5.5" fill="url(#universe-star-glow)" />
                    <circle cx="-126" cy="0" r="1.8" fill="#E8D4B0" />
                  </g>
                </g>
              </svg>

              {/* Central Softly Glowing Golden Heart with Integrated "R" */}
              <div className="pointer-events-none absolute flex items-center justify-center">
                <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
                  <svg
                    viewBox="0 0 100 100"
                    className="h-full w-full overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d="M50 84 C50 84 14 60 14 34 C14 21 24 13 35 13 C42.5 13 47.5 17.5 50 23 C52.5 17.5 57.5 13 65 13 C76 13 86 21 86 34 C86 60 50 84 50 84 Z"
                      fill="url(#universe-heart-fill)"
                      stroke="url(#universe-heart-stroke)"
                      strokeWidth="1.25"
                      strokeLinejoin="round"
                      filter="url(#universe-soft-glow)"
                    />
                    {/* Subtle inner hairline heart */}
                    <path
                      d="M50 77 C50 77 20 56 20 35 C20 25 27.5 19 36 19 C42 19 46.8 22.8 50 28 C53.2 22.8 58 19 64 19 C72.5 19 80 25 80 35 C80 56 50 77 50 77 Z"
                      fill="none"
                      stroke="rgba(232,212,176,0.28)"
                      strokeWidth="0.65"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <span className="font-editorial absolute -mt-1 text-3xl italic font-normal text-[#E8D4B0] drop-shadow-[0_0_12px_rgba(214,184,132,0.45)] sm:text-[2.15rem]">
                    R
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ChapterTransition>
  );
}
