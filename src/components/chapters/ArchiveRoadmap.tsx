"use client";

import { CHAPTERS } from "@/lib/chapters";

export function ArchiveRoadmap() {
  const upcoming = CHAPTERS.filter((c) => !c.implemented);

  return (
    <section
      id="archive-roadmap"
      className="relative mx-auto max-w-6xl px-6 pt-12 pb-32 md:px-10"
    >
      <div className="mb-10 flex flex-col gap-2 border-t border-[#C9A878]/15 pt-14">
        <span className="text-[11px] tracking-[0.28em] uppercase text-[#C9A878]/80">
          The Midnight Archive &mdash; Twelve Chapters
        </span>
        <h3 className="font-editorial text-3xl font-light text-[#F0E8DE] sm:text-4xl">
          Chapters Waiting to Unfold
        </h3>
        <p className="max-w-xl text-sm text-[#85818A]">
          Phase 1 establishes the atmospheric foundation, the 3D birthday gift
          unlock, and Chapter 02. The remaining chapters below are staged for
          upcoming phases.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {upcoming.map((ch) => (
          <div
            key={ch.number}
            className="rounded-xl border border-[#C9A878]/12 bg-[#0e0b11]/70 p-5 transition-colors hover:border-[#C9A878]/30"
          >
            <div className="flex items-center justify-between text-[10px] tracking-[0.24em] uppercase text-[#85818A]">
              <span>
                {ch.act} &middot; {ch.actTitle}
              </span>
              <span className="text-[#C9A878]/70">{ch.number}</span>
            </div>
            <h4 className="mt-2 font-editorial text-xl text-[#F0E8DE]/90">
              {ch.title}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-[#85818A]">
              {ch.subtitle}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
