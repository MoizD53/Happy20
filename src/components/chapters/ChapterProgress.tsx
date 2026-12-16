"use client";

import { useEffect, useState } from "react";
import { CHAPTERS } from "@/lib/chapters";

interface ChapterProgressProps {
  unlocked: boolean;
}

export function ChapterProgress({ unlocked }: ChapterProgressProps) {
  const [activeChapter, setActiveChapter] = useState("02");

  useEffect(() => {
    if (!unlocked) return;

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("section[data-chapter]")
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const num = entry.target.getAttribute("data-chapter");
            if (num) setActiveChapter(num);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [unlocked]);

  if (!unlocked) return null;

  const activeMeta =
    CHAPTERS.find((c) => c.number === activeChapter) ?? CHAPTERS[1];

  return (
    <aside
      aria-label="Chapter progress"
      className="pointer-events-none fixed top-6 left-6 right-6 z-30 flex items-center justify-between"
    >
      <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#C9A878]/20 bg-[#09090D]/75 px-4 py-2 backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-[#C9A878] shadow-[0_0_8px_#C9A878]" />
        <span className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A878]">
          {activeMeta.number} / {CHAPTERS.length}
        </span>
        <span className="hidden text-xs text-[#F0E8DE]/80 sm:inline">
          {activeMeta.title}
        </span>
      </div>
    </aside>
  );
}
