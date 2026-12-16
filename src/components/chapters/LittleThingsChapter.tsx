"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";
import { PROFILE_DETAILS, ProfileDetail } from "@/content/profile";
import { ChapterTransition } from "@/components/chapters/ChapterTransition";
import { ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/gsap";

export function LittleThingsChapter() {
  const chapter = CHAPTERS[3]; // 04. Little Things About You
  const gridRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeDetail, setActiveDetail] = useState<ProfileDetail | null>(null);

  useEffect(() => {
    if (!gridRef.current || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      cardsRef.current.forEach((card, idx) => {
        if (!card) return;
        const item = PROFILE_DETAILS[idx];
        if (!item) return;

        switch (item.choreography) {
          case "float":
            gsap.from(card, {
              y: 48,
              opacity: 0,
              duration: 1.0,
              ease: "power3.out",
              scrollTrigger: { trigger: card, start: "top 86%", once: true },
            });
            break;
          case "tilt":
            gsap.from(card, {
              rotateZ: idx % 2 === 0 ? -4 : 4,
              y: 30,
              opacity: 0,
              duration: 0.95,
              ease: "power2.out",
              scrollTrigger: { trigger: card, start: "top 86%", once: true },
            });
            break;
          case "orbit":
            gsap.from(card, {
              scale: 0.88,
              opacity: 0,
              duration: 1.1,
              ease: "back.out(1.2)",
              scrollTrigger: { trigger: card, start: "top 86%", once: true },
            });
            break;
          case "reveal":
          default:
            gsap.from(card, {
              clipPath: "inset(0% 0% 100% 0%)",
              opacity: 0,
              duration: 1.05,
              ease: "power3.inOut",
              scrollTrigger: { trigger: card, start: "top 86%", once: true },
            });
            break;
        }
      });
    }, gridRef);

    return () => ctx.revert();
  }, []);

  return (
    <ChapterTransition
      chapter={chapter}
      className="bg-gradient-to-b from-[#121215] via-[#14111B] to-[#140E0B]"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div
          ref={gridRef}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {PROFILE_DETAILS.map((detail, idx) => (
            <button
              key={detail.id}
              ref={(el) => {
                cardsRef.current[idx] = el;
              }}
              type="button"
              onClick={() => setActiveDetail(detail)}
              data-cursor="interactive"
              className="group relative flex flex-col items-start justify-between rounded-2xl border border-[#C4B5D6]/20 bg-gradient-to-br from-[#1E1929]/90 to-[#14111B]/95 p-6 text-left transition-all duration-500 hover:-translate-y-1.5 hover:border-[#C4B5D6]/50 hover:shadow-[0_12px_36px_rgba(196,181,214,0.12)]"
            >
              <div className="w-full">
                <div className="flex items-center justify-between text-[10px] tracking-[0.24em] uppercase text-[#C4B5D6]/90">
                  <span>{detail.category}</span>
                  <Sparkles className="h-3.5 w-3.5 opacity-60 transition-opacity group-hover:opacity-100" />
                </div>
                <h3 className="mt-4 font-editorial text-2xl font-light text-[#F3EFF7] transition-colors group-hover:text-[#E5DDF0]">
                  {detail.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A59BB3]">
                  {detail.shortNote}
                </p>
              </div>

              <span className="mt-6 text-[10px] tracking-[0.2em] uppercase text-[#C4B5D6]/80 group-hover:text-[#E5DDF0]">
                Tap to read &rarr;
              </span>
            </button>
          ))}
        </div>

        {/* Closing Statement */}
        <div className="mt-20 text-center">
          <p className="mx-auto max-w-2xl font-editorial text-2xl font-light italic text-[#F3EFF7]/90 sm:text-3xl">
            &ldquo;All these little things. And somehow, they make one
            extraordinary person.&rdquo;
          </p>
        </div>
      </div>

      {/* Interactive Detail Modal */}
      <AnimatePresence>
        {activeDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveDetail(null)}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-[#14111B]/88 p-6 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl border border-[#C4B5D6]/30 bg-gradient-to-br from-[#2A2338]/95 to-[#14111B]/98 p-8 text-left shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveDetail(null)}
                aria-label="Close detail"
                className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#C4B5D6]/30 text-[#F3EFF7] hover:border-[#E5DDF0]"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="text-[10px] tracking-[0.26em] uppercase text-[#C4B5D6]">
                {activeDetail.category}
              </span>
              <h4 className="mt-2 font-editorial text-3xl text-[#F3EFF7]">
                {activeDetail.title}
              </h4>
              <p className="mt-4 text-sm leading-relaxed text-[#F3EFF7]/85">
                {activeDetail.description}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ChapterTransition>
  );
}
