"use client";

import { ReactNode, useEffect, useRef } from "react";
import { ChapterMeta } from "@/lib/chapters";
import { ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/gsap";

interface ChapterTransitionProps {
  chapter: ChapterMeta;
  children: ReactNode;
  className?: string;
}

export function ChapterTransition({
  chapter,
  children,
  className = "",
}: ChapterTransitionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<SVGLineElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (prefersReducedMotion()) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const header = headerRef.current;
      const line = lineRef.current;
      const content = contentRef.current;

      if (line) {
        const length = line.getTotalLength();
        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(line, {
          strokeDashoffset: 0,
          duration: 1.4,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
        });
      }

      if (header) {
        gsap.from(header.children, {
          y: 26,
          opacity: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            once: true,
          },
        });
      }

      if (content) {
        switch (chapter.transitionStyle) {
          case "aperture":
            gsap.from(content, {
              clipPath: "inset(8% 12% 8% 12% round 24px)",
              opacity: 0.2,
              scale: 0.96,
              duration: 1.2,
              ease: "power3.out",
              scrollTrigger: {
                trigger: content,
                start: "top 82%",
                once: true,
              },
            });
            break;
          case "horizon":
            gsap.from(content, {
              y: 44,
              opacity: 0,
              duration: 1.05,
              ease: "power2.out",
              scrollTrigger: {
                trigger: content,
                start: "top 82%",
                once: true,
              },
            });
            break;
          case "celestial":
            gsap.from(content, {
              opacity: 0,
              scale: 0.97,
              duration: 1.25,
              ease: "power2.out",
              scrollTrigger: {
                trigger: content,
                start: "top 85%",
                once: true,
              },
            });
            break;
          case "curtain":
          default:
            gsap.from(content, {
              clipPath: "inset(0% 0% 100% 0%)",
              opacity: 0,
              duration: 1.15,
              ease: "power3.inOut",
              scrollTrigger: {
                trigger: content,
                start: "top 82%",
                once: true,
              },
            });
            break;
        }
      }
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [chapter.transitionStyle]);

  return (
    <section
      ref={sectionRef}
      id={chapter.slug}
      data-chapter={chapter.number}
      className={`relative w-full overflow-x-clip py-20 md:py-28 ${className}`}
    >
      {/* Chapter Header & SVG Line Draw Divider */}
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div ref={headerRef} className="mb-10 flex flex-col items-start gap-3">
          <h2 className="font-editorial text-4xl font-light tracking-tight text-[#F0E8DE] sm:text-5xl md:text-6xl">
            {chapter.title}
          </h2>

          <p className="max-w-xl text-sm leading-relaxed text-[#85818A] md:text-base">
            {chapter.subtitle}
          </p>
        </div>

        {/* Progressive SVG Golden Line */}
        <svg
          className="mb-12 h-[2px] w-full overflow-visible"
          viewBox="0 0 1000 2"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line
            ref={lineRef}
            x1="0"
            y1="1"
            x2="1000"
            y2="1"
            stroke="url(#gold-line-grad)"
            strokeWidth="1.5"
          />
          <defs>
            <linearGradient id="gold-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(201,168,120,0.85)" />
              <stop offset="65%" stopColor="rgba(168,120,128,0.45)" />
              <stop offset="100%" stopColor="rgba(201,168,120,0)" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Chapter Content */}
      <div ref={contentRef}>{children}</div>
    </section>
  );
}
