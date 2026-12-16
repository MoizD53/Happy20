"use client";

import { useEffect, useRef } from "react";
import { CHAPTERS } from "@/lib/chapters";
import { FINAL_DESK_LETTER } from "@/content/finalLetter";
import { ChapterTransition } from "@/components/chapters/ChapterTransition";
import { ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/gsap";

export function OneLastLetterChapter() {
  const chapter = CHAPTERS[9]; // 10. One Last Letter
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (!sheetRef.current || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.from(sheetRef.current, {
        y: 36,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sheetRef.current,
          start: "top 80%",
          once: true,
        },
      });

      if (headingRef.current) {
        gsap.from(headingRef.current, {
          clipPath: "inset(0% 100% 0% 0%)",
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 80%",
            once: true,
          },
        });
      }
    }, sheetRef);

    return () => ctx.revert();
  }, []);

  return (
    <ChapterTransition
      chapter={chapter}
      className="bg-gradient-to-b from-[#17110D] via-[#14100C] to-[#07080C]"
    >
      <div className="relative mx-auto max-w-2xl px-6 md:px-10">
        {/* Warm Candlelight Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#ffbe6b]/12 blur-3xl"
        />

        <div
          ref={sheetRef}
          className="antique-parchment relative overflow-hidden rounded-sm border border-[#734a22]/75 px-7 py-9 text-[#261509] sm:px-12 sm:py-12"
          style={{
            clipPath:
              "polygon(0.5% 0.2%, 99% 0%, 100% 99.2%, 98.5% 100%, 1% 99.5%, 0% 1.2%)",
          }}
        >
          <div className="film-grain pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply" />

          <div className="relative z-10 flex items-center justify-between border-b border-[#5a3718]/30 pb-3 text-[11px] font-semibold tracking-[0.24em] uppercase text-[#3f240e]">
            <span>One Last Letter</span>
            <span>{FINAL_DESK_LETTER.dateLabel}</span>
          </div>

          <h3
            ref={headingRef}
            className="relative z-10 mt-6 font-handwritten text-4xl text-[#261509] sm:text-5xl"
          >
            {FINAL_DESK_LETTER.heading}
          </h3>

          <div className="relative z-10 mt-6 space-y-5">
            {FINAL_DESK_LETTER.paragraphs.map((p, i) => (
              <p
                key={i}
                className="font-ink text-[22px] leading-[1.65] text-[#261509] [text-shadow:0_0.5px_0_rgba(38,21,9,0.18)] sm:text-[25px]"
              >
                {p}
              </p>
            ))}
          </div>

          <div className="relative z-10 mt-10 text-right">
            <p className="font-ink text-xl text-[#361f0d]">
              {FINAL_DESK_LETTER.signOff}
            </p>
            <p className="font-handwritten text-4xl text-[#261509]">
              {FINAL_DESK_LETTER.signature}
            </p>
          </div>
        </div>
      </div>
    </ChapterTransition>
  );
}
