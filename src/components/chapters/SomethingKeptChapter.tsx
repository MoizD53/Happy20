"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Gift } from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";
import { TREASURE_SURPRISE } from "@/content/future";
import { ChapterTransition } from "@/components/chapters/ChapterTransition";
import { useAudioPlayer } from "@/context/AudioContext";
import { ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/gsap";

export function SomethingKeptChapter() {
  const chapter = CHAPTERS[8]; // 09. Something I Kept for You
  const { pauseForMedia } = useAudioPlayer();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const envelopeBodyRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const ribbonRef = useRef<HTMLDivElement | null>(null);
  const sealLeftRef = useRef<HTMLDivElement | null>(null);
  const sealRightRef = useRef<HTMLDivElement | null>(null);
  const letterRef = useRef<HTMLDivElement | null>(null);
  const letterContentRef = useRef<HTMLDivElement | null>(null);

  const [isUnsealing, setIsUnsealing] = useState(false);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (!stageRef.current || !sceneRef.current) return;

    if (prefersReducedMotion()) {
      gsap.set(sceneRef.current, { opacity: 1, y: 0, scale: 1 });
      return;
    }

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sceneRef.current,
        { y: 32, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: stageRef.current,
            start: "top 78%",
            once: true,
          },
        }
      );
    }, stageRef);

    return () => ctx.revert();
  }, []);

  const handleUnseal = () => {
    if (opened || isUnsealing) return;
    setIsUnsealing(true);

    if (prefersReducedMotion()) {
      gsap.set(ribbonRef.current, { opacity: 0 });
      gsap.set([sealLeftRef.current, sealRightRef.current], { opacity: 0 });
      gsap.set(flapRef.current, { rotateX: 175, zIndex: 5 });
      gsap.set(envelopeBodyRef.current, { y: 110 });
      gsap.set(letterRef.current, {
        opacity: 1,
        y: -70,
        scaleX: 1,
        scaleY: 1,
        zIndex: 25,
      });
      gsap.set(letterContentRef.current, { opacity: 1 });
      setOpened(true);
      setIsUnsealing(false);
      return;
    }

    ensureGsapRegistered();
    const tl = gsap.timeline({
      onComplete: () => {
        setOpened(true);
        setIsUnsealing(false);
      },
    });

    // 1. Burgundy ribbon parts & gold wax seal cracks
    tl.to(ribbonRef.current, {
      opacity: 0,
      scaleX: 1.08,
      duration: 0.45,
      ease: "power2.out",
    });
    tl.to(
      sealLeftRef.current,
      {
        x: -18,
        y: 8,
        rotation: -24,
        opacity: 0,
        duration: 0.45,
        ease: "power2.out",
      },
      "-=0.2"
    );
    tl.to(
      sealRightRef.current,
      {
        x: 18,
        y: 10,
        rotation: 24,
        opacity: 0,
        duration: 0.45,
        ease: "power2.out",
      },
      "<"
    );

    // 2. Envelope flap slowly opens upward
    tl.to(
      flapRef.current,
      {
        rotateX: 174,
        duration: 0.95,
        ease: "power3.inOut",
      },
      "-=0.15"
    );

    // 3. Place opened flap behind the letter & reveal tucked letter inside pocket
    tl.set(flapRef.current, { zIndex: 5 });
    tl.set(letterRef.current, { opacity: 1 });

    // 4. Slide the letter physically out from INSIDE the envelope while envelope settles behind it
    tl.to(
      envelopeBodyRef.current,
      {
        y: 115,
        duration: 1.05,
        ease: "power3.out",
      },
      "emerge"
    );
    tl.to(
      letterRef.current,
      {
        y: -75,
        duration: 1.05,
        ease: "power3.out",
      },
      "emerge"
    );

    // 5. Bring emerging letter forward & unfold smoothly to full readable size
    tl.set(letterRef.current, { zIndex: 25 });
    tl.to(letterRef.current, {
      scaleX: 1,
      scaleY: 1,
      duration: 0.8,
      ease: "power3.out",
    });
    tl.to(
      letterContentRef.current,
      {
        opacity: 1,
        duration: 0.65,
        ease: "power2.out",
      },
      "-=0.45"
    );
  };

  return (
    <ChapterTransition
      chapter={chapter}
      className="relative overflow-x-clip bg-gradient-to-b from-[#091316] via-[#17110D] to-[#14100C]"
    >
      {/* Warm Candlelight & Lantern Bokeh Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-8 h-64 w-64 rounded-full bg-[#ffbe6b]/12 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-10 h-56 w-56 rounded-full bg-[#C9A878]/10 blur-[80px]"
      />

      <div
        ref={stageRef}
        className="relative mx-auto flex max-w-3xl flex-col items-center px-6 pb-20 md:px-10"
      >
        {!opened && (
          <p className="mb-8 text-center font-editorial text-xl italic text-[#C9A878]/90 sm:text-2xl">
            A little something, just for you &mdash; open it.
          </p>
        )}

        {/* Unified Envelope + Emerging Letter Stage (Envelope stays behind letter!) */}
        <div
          ref={sceneRef}
          className={`perspective-stage relative flex w-full max-w-xl flex-col items-center opacity-0 transition-[padding] duration-700 ${
            opened ? "pt-24 pb-32" : "pt-8 pb-8"
          }`}
        >
          {/* THE ONE AGED PARCHMENT LETTER (Starts hidden inside, emerges upward & unfolds) */}
          <div
            ref={letterRef}
            style={{
              opacity: 0,
              transform: "scale(0.68, 0.42)",
              transformOrigin: "center bottom",
              clipPath:
                "polygon(0.5% 0.2%, 99% 0%, 100% 99.2%, 98.5% 100%, 1% 99.5%, 0% 1.2%)",
            }}
            className="antique-parchment relative z-10 w-full max-w-lg overflow-hidden rounded-sm border border-[#734a22]/75 px-7 py-8 text-center text-[#261509] sm:px-11 sm:py-10"
          >
            <div className="film-grain pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply" />

            <div
              ref={letterContentRef}
              className="relative z-10 opacity-0"
            >
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#5a3718]/40 bg-[#5a3718]/10 text-[#3f240e]">
                <Gift className="h-4 w-4" />
              </div>

              <span className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#4a2b10]">
                {TREASURE_SURPRISE.subtitle}
              </span>

              <h3 className="mt-2 font-handwritten text-4xl text-[#261509] sm:text-5xl">
                {TREASURE_SURPRISE.title}
              </h3>

              <div className="mx-auto my-4 h-px w-24 bg-[#5a3718]/35" />

              {TREASURE_SURPRISE.type === "photograph" &&
                TREASURE_SURPRISE.mediaSrc && (
                  <div className="relative mx-auto mb-5 aspect-[4/3] w-full max-w-sm overflow-hidden rounded-sm border border-[#734a22]/45 shadow-md">
                    <Image
                      src={TREASURE_SURPRISE.mediaSrc}
                      alt={TREASURE_SURPRISE.title}
                      fill
                      sizes="(max-width: 768px) 90vw, 400px"
                      className="object-cover"
                    />
                  </div>
                )}

              {TREASURE_SURPRISE.type === "video" &&
                TREASURE_SURPRISE.mediaSrc && (
                  <video
                    src={TREASURE_SURPRISE.mediaSrc}
                    controls
                    onPlay={pauseForMedia}
                    className="mx-auto mb-5 aspect-video w-full max-w-md rounded-sm border border-[#734a22]/45 shadow-md"
                  />
                )}

              <p className="mx-auto max-w-md whitespace-pre-line font-ink text-[23px] leading-[1.6] text-[#261509] [text-shadow:0_0.5px_0_rgba(38,21,9,0.18)] sm:text-[26px]">
                {TREASURE_SURPRISE.message}
              </p>

              {TREASURE_SURPRISE.closing && (
                <p className="mt-5 font-handwritten text-[26px] text-[#3f240e] sm:text-3xl">
                  {TREASURE_SURPRISE.closing}
                </p>
              )}
            </div>
          </div>

          {/* THE ONE VINTAGE ENVELOPE (Remains behind the letter after opening) */}
          <div
            ref={envelopeBodyRef}
            onClick={handleUnseal}
            role="button"
            tabIndex={opened ? -1 : 0}
            aria-label="Open keepsake envelope"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleUnseal();
              }
            }}
            className={`preserve-3d absolute bottom-8 h-52 w-full max-w-[380px] rounded-sm border border-[#bfa780]/55 shadow-[0_28px_70px_rgba(0,0,0,0.85)] sm:h-60 ${
              opened ? "cursor-default" : "cursor-pointer"
            }`}
            style={{
              background:
                "linear-gradient(155deg, #d8c29b 0%, #c1a373 100%)",
              zIndex: 12,
            }}
          >
            {/* Envelope Front Pocket (Covers tucked letter until it slides out) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[15] rounded-sm"
              style={{
                clipPath: "polygon(0 28%, 50% 62%, 100% 28%, 100% 100%, 0 100%)",
                background:
                  "linear-gradient(160deg, #e7d7bc 0%, #d4be98 55%, #bfa478 100%)",
                boxShadow: "inset 0 6px 18px rgba(58,36,14,0.18)",
              }}
            />

            {/* 3D Hinged Top Flap */}
            <div
              ref={flapRef}
              className="preserve-3d absolute top-0 left-0 z-20 h-32 w-full origin-top sm:h-36"
              style={{
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                background:
                  "linear-gradient(180deg, #efe2ca 0%, #d6bf97 100%)",
                boxShadow: "0 6px 14px rgba(45,28,12,0.22)",
              }}
            />

            {/* Deep Burgundy Silk Ribbon */}
            <div
              ref={ribbonRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[22] overflow-hidden"
            >
              <div
                className="absolute top-1/2 -left-6 h-6 w-[115%] -translate-y-1/2 -rotate-[12deg] shadow-[0_4px_14px_rgba(0,0,0,0.45)]"
                style={{
                  background:
                    "linear-gradient(180deg, #6e1c2e 0%, #4a101d 50%, #380b15 100%)",
                }}
              />
              <div
                className="absolute -top-6 left-1/2 h-[125%] w-6 -translate-x-1/2 rotate-[18deg] shadow-[0_4px_14px_rgba(0,0,0,0.45)]"
                style={{
                  background:
                    "linear-gradient(90deg, #6e1c2e 0%, #4a101d 50%, #380b15 100%)",
                }}
              />
            </div>

            {/* Split Champagne-Gold Wax Seal */}
            <div className="absolute top-[112px] left-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center sm:top-[126px]">
              <div
                ref={sealLeftRef}
                className="metallic-gold h-14 w-7 rounded-l-full border-y-2 border-l-2 border-[#f3dfb8]/60 shadow-lg"
              />
              <div
                ref={sealRightRef}
                className="metallic-gold h-14 w-7 rounded-r-full border-y-2 border-r-2 border-[#f3dfb8]/60 shadow-lg"
              />
              {!isUnsealing && !opened && (
                <svg
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute h-7 w-7 text-[#593c18]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  aria-hidden="true"
                >
                  <path d="M12 20V5" />
                  <path d="M12 14c-3 0-4.5-2-4.5-4.5 2.5 0 4.5 1.5 4.5 4.5z" />
                  <path d="M12 11c3 0 4.5-2 4.5-4.5-2.5 0-4.5 1.5-4.5 4.5z" />
                  <path d="M12 17c2.5 0 4-1.5 4-3.5-2 0-4 1.2-4 3.5z" />
                </svg>
              )}
            </div>
          </div>
        </div>
      </div>
    </ChapterTransition>
  );
}
