"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { CHAPTERS } from "@/lib/chapters";
import { EXHIBITION_GALLERY, GalleryItem } from "@/content/gallery";
import {
  ensureGsapRegistered,
  gsap,
  isMobileViewport,
  prefersReducedMotion,
} from "@/lib/gsap";

type MuseumPhase = "opening" | "photo" | "closing";

interface StageCameraTarget {
  scale: number;
  xPercent: number;
  yPercent: number;
}

const WIDE_VIEW: StageCameraTarget = {
  scale: 1,
  xPercent: 0,
  yPercent: 0,
};

/**
 * Exact inner-frame coordinates measured on public/images/exhibition/museum-backdrop.jpg (1024x498)
 * so the original full-resolution photographs sit crisply inside each gold frame.
 * Tour order: Left -> Right -> Center Hero.
 */
const FRAME_SLOTS: Record<
  string,
  {
    style: React.CSSProperties;
    camera: StageCameraTarget;
    objectPosition: string;
  }
> = {
  "exhibit-left-hero": {
    style: {
      left: "20.8%",
      top: "34.1%",
      width: "12.3%",
      height: "33.1%",
    },
    camera: { scale: 2.35, xPercent: 23.05, yPercent: -0.7 },
    objectPosition: "50% 35%",
  },
  "exhibit-right-hero": {
    style: {
      left: "66.8%",
      top: "34.1%",
      width: "12.3%",
      height: "33.1%",
    },
    camera: { scale: 2.35, xPercent: -22.95, yPercent: -0.7 },
    objectPosition: "50% 22%",
  },
  "exhibit-back-hero": {
    style: {
      left: "41.1%",
      top: "30.7%",
      width: "17.4%",
      height: "37.0%",
    },
    camera: { scale: 2.25, xPercent: 0, yPercent: 0.8 },
    objectPosition: "50% 20%",
  },
};

function adaptCameraForMobile(
  cam: StageCameraTarget,
  mobile: boolean
): StageCameraTarget {
  if (!mobile) return cam;
  return {
    scale: Math.max(1.65, cam.scale * 0.78),
    xPercent: cam.xPercent * 0.88,
    yPercent: cam.yPercent * 0.85,
  };
}

export function ArtOfHerChapter() {
  const chapter = CHAPTERS[2]; // 03. The Art of Her
  const sectionRef = useRef<HTMLElement | null>(null);
  const cameraStageRef = useRef<HTMLDivElement | null>(null);

  const featuredItems = useMemo(
    () => EXHIBITION_GALLERY.filter((item) => item.featured),
    []
  );

  const [phase, setPhase] = useState<MuseumPhase>("opening");
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const lastPhaseRef = useRef<MuseumPhase>("opening");
  const lastPhotoIdxRef = useRef<number | null>(null);

  useEffect(() => {
    const isReduced = prefersReducedMotion();
    setReducedMotion(isReduced);
    if (isReduced || !sectionRef.current || !cameraStageRef.current) return;

    ensureGsapRegistered();
    const mobile = isMobileViewport();

    const updateHud = (nextPhase: MuseumPhase, nextIdx: number | null) => {
      if (
        lastPhaseRef.current !== nextPhase ||
        lastPhotoIdxRef.current !== nextIdx
      ) {
        lastPhaseRef.current = nextPhase;
        lastPhotoIdxRef.current = nextIdx;
        setPhase(nextPhase);
        setActivePhotoIndex(nextIdx);
      }
    };

    const ctx = gsap.context(() => {
      const stage = cameraStageRef.current!;
      gsap.set(stage, WIDE_VIEW);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.15,
          onUpdate: (self) => {
            const p = self.progress;
            if (p < 0.08) {
              updateHud("opening", null);
            } else if (p > 0.9) {
              updateHud("closing", null);
            }
          },
        },
      });

      // Opening: hold wide front-wall view
      tl.to(stage, {
        ...WIDE_VIEW,
        duration: 0.7,
        ease: "none",
      });

      // Left -> Right -> Center Hero camera sequence
      featuredItems.forEach((item, idx) => {
        const slot = FRAME_SLOTS[item.id];
        if (!slot) return;
        const target = adaptCameraForMobile(slot.camera, mobile);

        // Zoom in to this photograph
        tl.to(stage, {
          ...target,
          duration: 1.45,
          ease: "power2.inOut",
          onStart: () => updateHud("photo", idx),
          onReverseComplete: () =>
            updateHud(
              idx === 0 ? "opening" : "photo",
              idx === 0 ? null : idx - 1
            ),
        });

        // Hold briefly
        tl.to(stage, {
          ...target,
          duration: 0.9,
          ease: "none",
          onStart: () => updateHud("photo", idx),
        });

        // Zoom back out to wide view before next stop
        if (idx < featuredItems.length - 1) {
          tl.to(stage, {
            ...WIDE_VIEW,
            duration: 1.3,
            ease: "power2.inOut",
            onStart: () => updateHud("photo", null),
          });
        }
      });

      // Final zoom back out to reveal all three photographs together
      tl.to(stage, {
        ...WIDE_VIEW,
        duration: 1.6,
        ease: "power2.out",
        onStart: () => updateHud("closing", null),
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [featuredItems]);

  // Reduced-motion manual jump helper
  const jumpToTarget = (nextPhase: MuseumPhase, idx: number | null) => {
    setPhase(nextPhase);
    setActivePhotoIndex(idx);
    if (!cameraStageRef.current) return;

    if (nextPhase === "opening" || nextPhase === "closing") {
      gsap.set(cameraStageRef.current, WIDE_VIEW);
    } else if (idx !== null && featuredItems[idx]) {
      const slot = FRAME_SLOTS[featuredItems[idx].id];
      if (slot) {
        gsap.set(
          cameraStageRef.current,
          adaptCameraForMobile(slot.camera, isMobileViewport())
        );
      }
    }
  };

  const activeItem: GalleryItem | null =
    activePhotoIndex !== null ? featuredItems[activePhotoIndex] ?? null : null;

  return (
    <section
      ref={sectionRef}
      id={chapter.slug}
      data-chapter={chapter.number}
      className={`relative w-full bg-[#071711] ${
        reducedMotion ? "h-screen" : "h-[440vh] md:h-[500vh]"
      }`}
    >
      {/* Sticky Full-Viewport Emerald Exhibition Wall + Dedicated Quote Area */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden bg-[#071711]">
        {/* Gallery Stage Area */}
        <div className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
          <div
            ref={cameraStageRef}
            style={{
              width: "min(100%, calc((100vh - 116px) * 1024 / 498))",
            }}
            className="relative aspect-[1024/498] shrink-0"
          >
            <Image
              src="/images/exhibition/museum-backdrop.jpg"
              alt="The Art of Her — Emerald Exhibition Gallery"
              fill
              priority
              unoptimized
              sizes="100vw"
              className="object-cover select-none"
            />

            {/* Original Full-Resolution Photographs Rendered Inside Each Gold Frame */}
            {featuredItems.map((item) => {
              const slot = FRAME_SLOTS[item.id];
              if (!slot) return null;
              return (
                <div
                  key={item.id}
                  style={slot.style}
                  className="absolute overflow-hidden shadow-[inset_0_0_14px_rgba(0,0,0,0.45)]"
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 768px) 90vw, 55vw"
                    style={{ objectPosition: slot.objectPosition }}
                    className="object-cover"
                  />
                </div>
              );
            })}
          </div>

          {/* Subtle Top/Bottom Cinematic Gradient Scrims */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#071711]/60 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#071711] to-transparent"
          />
        </div>

        {/* Dedicated Clean Area Below Gallery Wall for Captions & Closing Quote */}
        <div className="relative z-20 flex min-h-[104px] w-full items-center justify-center bg-gradient-to-t from-[#06120d] via-[#071711]/95 to-[#071711]/80 px-6 py-5 sm:min-h-[116px] sm:px-10 sm:py-6">
          {/* Focused Photograph Caption Placard */}
          <div
            className={`pointer-events-none absolute inset-x-0 mx-auto max-w-xl px-6 text-center transition-all duration-500 ${
              phase === "photo" && activeItem
                ? "translate-y-0 opacity-100"
                : "translate-y-2 opacity-0"
            }`}
          >
            {activeItem && (
              <div className="inline-block rounded-full border border-[#C9A878]/35 bg-[#071711]/85 px-6 py-2 backdrop-blur-md">
                <p className="font-editorial text-lg italic tracking-wide text-[#F0E8DE] sm:text-xl">
                  {activeItem.caption}
                </p>
              </div>
            )}
          </div>

          {/* Closing Wide Gallery Quote (never overlaps bench or frames) */}
          <div
            className={`pointer-events-none mx-auto max-w-3xl px-2 text-center transition-all duration-700 ${
              phase === "closing"
                ? "translate-y-0 opacity-100"
                : "translate-y-3 opacity-0"
            }`}
          >
            <p className="font-editorial text-xl font-light italic leading-[1.55] text-[#F0E8DE] [text-shadow:0_2px_14px_rgba(0,0,0,0.75)] sm:text-2xl md:text-[1.75rem]">
              &ldquo;Every picture holds a moment. But none of them can hold
              everything that makes you, you.&rdquo;
            </p>
          </div>
        </div>

        {/* Reduced-Motion Accessible Tour Controls */}
        {reducedMotion && (
          <div className="absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#C9A878]/30 bg-[#09090D]/85 px-4 py-2 backdrop-blur-md">
            <button
              type="button"
              onClick={() => jumpToTarget("opening", null)}
              className="px-2 text-xs text-[#C9A878]"
            >
              Wide
            </button>
            {featuredItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToTarget("photo", idx)}
                className={`h-6 w-6 rounded-full text-xs ${
                  activePhotoIndex === idx
                    ? "bg-[#C9A878] text-[#09090D]"
                    : "text-[#F0E8DE]/75"
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              type="button"
              onClick={() => jumpToTarget("closing", null)}
              className="px-2 text-xs text-[#C9A878]"
            >
              End
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
