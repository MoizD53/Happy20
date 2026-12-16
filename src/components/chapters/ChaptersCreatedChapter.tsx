"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Pause, Play, X } from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";
import { MEMORY_MILESTONES, MemoryMilestone } from "@/content/memories";
import { ChapterTransition } from "@/components/chapters/ChapterTransition";
import { useAudioPlayer } from "@/context/AudioContext";
import { ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/gsap";

export function ChaptersCreatedChapter() {
  const chapter = CHAPTERS[4]; // 05. The Chapters We Created
  const { pauseForMedia } = useAudioPlayer();

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);

  const [selected, setSelected] = useState<MemoryMilestone | null>(null);
  const [voicePlaying, setVoicePlaying] = useState(false);

  useEffect(() => {
    if (!timelineRef.current || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: timelineRef.current,
              start: "top 75%",
              end: "bottom 75%",
              scrub: true,
            },
          }
        );
      }

      itemsRef.current.forEach((el, idx) => {
        if (!el) return;
        gsap.from(el, {
          x: idx % 2 === 0 ? -36 : 36,
          opacity: 0,
          duration: 0.95,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 84%",
            once: true,
          },
        });
      });
    }, timelineRef);

    return () => ctx.revert();
  }, []);

  const closeModal = () => {
    voiceAudioRef.current?.pause();
    setVoicePlaying(false);
    setSelected(null);
  };

  const toggleVoiceNote = async (src: string) => {
    if (!voiceAudioRef.current) {
      voiceAudioRef.current = new Audio(src);
      voiceAudioRef.current.onended = () => setVoicePlaying(false);
    }
    if (voicePlaying) {
      voiceAudioRef.current.pause();
      setVoicePlaying(false);
    } else {
      pauseForMedia();
      try {
        await voiceAudioRef.current.play();
        setVoicePlaying(true);
      } catch {
        setVoicePlaying(false);
      }
    }
  };

  return (
    <ChapterTransition
      chapter={chapter}
      className="bg-gradient-to-b from-[#140E0B] via-[#1B130F] to-[#091316]"
    >
      <div className="mx-auto max-w-5xl px-6 md:px-10">
        <div ref={timelineRef} className="relative py-6">
          {/* Glowing Caramel Spine */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-4 w-px bg-[#C8945C]/20 md:left-1/2"
          />
          <div
            ref={lineRef}
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-4 w-[2px] origin-top bg-gradient-to-b from-[#C8945C] via-[#E2B683] to-[#C8945C]/30 shadow-[0_0_14px_rgba(200,148,92,0.55)] md:left-1/2"
          />

          <div className="space-y-16">
            {MEMORY_MILESTONES.map((m, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <div
                  key={m.id}
                  ref={(el) => {
                    itemsRef.current[idx] = el;
                  }}
                  className={`relative flex flex-col pl-12 md:w-1/2 md:pl-0 ${
                    isLeft
                      ? "md:pr-12 md:text-right"
                      : "md:ml-auto md:pl-12 md:text-left"
                  }`}
                >
                  {/* Caramel Node */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-2 left-[11px] h-3 w-3 rounded-full border border-[#F2E7DA]/70 bg-[#C8945C] shadow-[0_0_12px_#C8945C] md:top-3 ${
                      isLeft ? "md:-right-[7px] md:left-auto" : "md:-left-[6px]"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setSelected(m)}
                    data-cursor="interactive"
                    className="group overflow-hidden rounded-2xl border border-[#C8945C]/22 bg-gradient-to-br from-[#211712]/95 to-[#140E0B]/95 p-5 text-left transition-all duration-400 hover:border-[#E2B683]/55"
                  >
                    <div className="relative mb-4 aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#140E0B]">
                      <Image
                        src={m.mediaSrc}
                        alt={m.title}
                        fill
                        sizes="(max-width: 768px) 85vw, 420px"
                        className="object-contain transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                    <span className="text-[10px] tracking-[0.24em] uppercase text-[#C8945C]">
                      {m.date}
                    </span>
                    <h3 className="mt-1 font-editorial text-2xl text-[#F2E7DA]">
                      {m.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#A8998A]">
                      {m.description}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Closing Quote */}
        <div className="mt-20 text-center">
          <p className="font-editorial text-2xl font-light italic text-[#F2E7DA]/90 sm:text-3xl">
            &ldquo;Some moments pass. Some become part of us.&rdquo;
          </p>
        </div>
      </div>

      {/* Expanded Milestone Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-[#09090D]/90 p-5 backdrop-blur-lg"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-midnight relative w-full max-w-2xl overflow-hidden rounded-3xl p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close memory"
                className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A878]/30 bg-[#09090D]/80 text-[#F0E8DE]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#09090D]">
                {selected.mediaType === "video" ? (
                  <video
                    src={selected.mediaSrc}
                    controls
                    onPlay={pauseForMedia}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={selected.mediaSrc}
                    alt={selected.title}
                    fill
                    sizes="(max-width: 768px) 92vw, 640px"
                    className="object-contain"
                  />
                )}
              </div>

              <div className="mt-5 space-y-2">
                <div className="flex flex-wrap items-center gap-3 text-[11px] tracking-[0.22em] uppercase text-[#C9A878]">
                  <span>{selected.date}</span>
                  {selected.location && (
                    <span className="flex items-center gap-1 text-[#85818A]">
                      <MapPin className="h-3 w-3" />
                      {selected.location}
                    </span>
                  )}
                </div>
                <h4 className="font-editorial text-3xl text-[#F0E8DE]">
                  {selected.title}
                </h4>
                <p className="text-sm leading-relaxed text-[#F0E8DE]/80">
                  {selected.description}
                </p>

                {selected.voiceNoteSrc && (
                  <button
                    type="button"
                    onClick={() => void toggleVoiceNote(selected.voiceNoteSrc!)}
                    className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#C9A878]/40 bg-[#C9A878]/10 px-4 py-2 text-xs text-[#C9A878]"
                  >
                    {voicePlaying ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {voicePlaying ? "Pause Voice Note" : "Play Voice Note"}
                    </span>
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ChapterTransition>
  );
}
