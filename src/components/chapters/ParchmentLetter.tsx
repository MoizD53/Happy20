"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Feather, RotateCcw } from "lucide-react";
import { LETTER_CONFIG, LETTER_PAGES } from "@/lib/letterContent";
import { ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/gsap";

export function ParchmentLetter() {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const pageBodyRef = useRef<HTMLDivElement | null>(null);
  const finaleRef = useRef<HTMLDivElement | null>(null);

  const [pageIndex, setPageIndex] = useState(0);
  const [showFinale, setShowFinale] = useState(false);

  const totalPages = LETTER_PAGES.length;
  const currentPage = LETTER_PAGES[pageIndex];

  // Unfold entrance animation
  useEffect(() => {
    if (!sheetRef.current || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.from(sheetRef.current, {
        scaleY: 0.25,
        opacity: 0,
        rotateX: -18,
        duration: 1.05,
        ease: "power3.out",
      });
    }, sheetRef);

    return () => ctx.revert();
  }, []);

  // Finale reveal animation
  useEffect(() => {
    if (!showFinale || !finaleRef.current || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.from(finaleRef.current?.children ?? [], {
        y: 22,
        opacity: 0,
        duration: 1.1,
        stagger: 0.28,
        ease: "power3.out",
      });
    }, finaleRef);

    return () => ctx.revert();
  }, [showFinale]);

  const turnToPage = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= totalPages) return;
    if (prefersReducedMotion() || !pageBodyRef.current) {
      setPageIndex(nextIndex);
      return;
    }

    const direction = nextIndex > pageIndex ? 1 : -1;
    gsap.to(pageBodyRef.current, {
      opacity: 0,
      x: -18 * direction,
      rotateY: -6 * direction,
      duration: 0.24,
      ease: "power2.in",
      onComplete: () => {
        setPageIndex(nextIndex);
        gsap.fromTo(
          pageBodyRef.current,
          { opacity: 0, x: 18 * direction, rotateY: 6 * direction },
          {
            opacity: 1,
            x: 0,
            rotateY: 0,
            duration: 0.34,
            ease: "power2.out",
          }
        );
      },
    });
  };

  if (showFinale) {
    return (
      <div
        ref={finaleRef}
        className="relative mx-auto flex max-w-2xl flex-col items-center px-6 py-16 text-center"
      >
        {/* Warm Candlelight Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffbe6b]/12 blur-3xl"
        />

        <p className="font-handwritten text-5xl text-[#C9A878] sm:text-6xl">
          {LETTER_CONFIG.signatureName}
        </p>

        <div className="my-6 h-px w-24 bg-gradient-to-r from-transparent via-[#C9A878]/60 to-transparent" />

        <p className="font-editorial text-2xl font-light tracking-wide text-[#F0E8DE] sm:text-3xl">
          &ldquo;Every word, a little piece of me.&rdquo;
        </p>

        <p className="mt-4 max-w-lg font-editorial text-xl italic text-[#C9A878]/90 sm:text-2xl">
          If I could create a thousand worlds, I&apos;d still choose this one
          with you.
        </p>

        <div className="mt-10 space-y-1 text-[11px] tracking-[0.34em] uppercase text-[#85818A]">
          <p>End of This Little World</p>
          <p className="text-[#C9A878]/85">Beginning of Many More.</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowFinale(false);
            setPageIndex(0);
          }}
          className="mt-12 flex items-center gap-2 rounded-full border border-[#C9A878]/25 bg-[#09090D]/70 px-5 py-2 text-[11px] tracking-[0.2em] uppercase text-[#C9A878]/85 transition-colors hover:border-[#C9A878]/60 hover:text-[#C9A878]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Read Letter Again</span>
        </button>
      </div>
    );
  }

  return (
    <div className="perspective-stage relative mx-auto w-full max-w-xl px-4 py-4">
      {/* Warm Candlelight Glow Behind Parchment */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-3xl bg-[radial-gradient(circle_at_30%_25%,rgba(255,190,107,0.16),transparent_65%)] blur-2xl"
      />

      {/* Antique Coffee-Stained Parchment Sheet */}
      <div
        ref={sheetRef}
        className="antique-parchment preserve-3d relative overflow-hidden rounded-sm border border-[#734a22]/75 px-6 py-7 text-[#261509] sm:px-10 sm:py-9"
        style={{
          clipPath:
            "polygon(0.6% 0.2%, 98.8% 0%, 100% 99.1%, 98.4% 100%, 1.1% 99.4%, 0% 1.4%)",
        }}
      >
        {/* Vintage Paper Fiber Grain */}
        <div className="film-grain pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply" />

        {/* Subtle Coffee Ring Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -bottom-10 h-44 w-44 rounded-full border-[3px] border-[#6b3a14]/20 opacity-55 blur-[1px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-14 -left-8 h-32 w-32 rounded-full border-[2px] border-[#6b3a14]/15 opacity-50 blur-[1px]"
        />

        {/* Subtle Ruled Ink Lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(transparent, transparent 35px, #5a3718 36px)",
            backgroundPositionY: "24px",
          }}
        />

        {/* Faint Horizontal Fold Crease */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-0 left-0 h-px bg-[#4a2b10]/28 shadow-[0_1px_5px_rgba(38,21,9,0.2)]"
        />

        {/* Parchment Header */}
        <div className="relative z-10 flex items-center justify-end border-b border-[#5a3718]/30 pb-3 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#3f240e]">
          <span>
            Page {currentPage.pageNumber} of {totalPages}
          </span>
        </div>

        {/* Quill Divider */}
        <div className="relative z-10 my-4 flex items-center justify-center gap-3 text-[#4a2b10]/80">
          <span className="h-px w-8 bg-[#5a3718]/35" />
          <Feather className="h-3.5 w-3.5" />
          <span className="h-px w-8 bg-[#5a3718]/35" />
        </div>

        {/* Handwritten Dark Sepia Ink Content */}
        <div
          ref={pageBodyRef}
          className="relative z-10 min-h-[290px] space-y-5 sm:min-h-[320px]"
        >
          {currentPage.heading && (
            <h3 className="font-handwritten text-3xl text-[#261509] sm:text-4xl">
              {currentPage.heading}
            </h3>
          )}

          {currentPage.paragraphs.map((para, idx) => (
            <p
              key={idx}
              className="font-ink text-[22px] leading-[1.6] text-[#261509] [text-shadow:0_0.5px_0_rgba(38,21,9,0.18)] sm:text-[25px]"
            >
              {para}
            </p>
          ))}

          {pageIndex === totalPages - 1 && (
            <div className="pt-4 text-right">
              <p className="font-ink text-xl text-[#361f0d]">
                {LETTER_CONFIG.closingSignOff}
              </p>
              <p className="font-handwritten text-3xl text-[#261509]">
                {LETTER_CONFIG.signatureName}
              </p>
            </div>
          )}
        </div>

        {/* Page Navigation Footer */}
        <div className="relative z-10 mt-8 flex items-center justify-between border-t border-[#5a3718]/25 pt-4">
          <button
            type="button"
            onClick={() => turnToPage(pageIndex - 1)}
            disabled={pageIndex === 0}
            className="flex items-center gap-1.5 rounded-full bg-[#4e2e14]/20 px-4 py-1.5 text-xs font-semibold text-[#2b180a] transition-colors hover:bg-[#4e2e14]/35 disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          {/* Page Dots */}
          <div className="flex items-center gap-1.5">
            {LETTER_PAGES.map((p, idx) => (
              <button
                key={p.pageNumber}
                type="button"
                aria-label={`Go to page ${p.pageNumber}`}
                onClick={() => turnToPage(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === pageIndex
                    ? "w-5 bg-[#361f0d]"
                    : "w-1.5 bg-[#5a3718]/45 hover:bg-[#361f0d]/75"
                }`}
              />
            ))}
          </div>

          {pageIndex < totalPages - 1 ? (
            <button
              type="button"
              onClick={() => turnToPage(pageIndex + 1)}
              className="flex items-center gap-1.5 rounded-full bg-[#361f0d] px-4 py-1.5 text-xs font-medium text-[#eed7b0] transition-colors hover:bg-[#241307]"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowFinale(true)}
              className="flex items-center gap-1.5 rounded-full bg-[#5e191e] px-4 py-1.5 text-xs font-medium text-[#eed7b0] transition-colors hover:bg-[#461115]"
            >
              <span>Finish</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
