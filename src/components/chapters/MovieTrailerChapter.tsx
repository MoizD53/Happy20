"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Film, Pause, Play, RotateCcw } from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";
import { MOVIE_CONFIG, MOVIE_SCENES } from "@/content/movie";
import { ChapterTransition } from "@/components/chapters/ChapterTransition";
import { useAudioPlayer } from "@/context/AudioContext";

export function MovieTrailerChapter() {
  const chapter = CHAPTERS[5]; // 06. If Our Story Were a Movie
  const { pauseForMedia } = useAudioPlayer();

  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentScene = MOVIE_SCENES[sceneIndex];

  useEffect(() => {
    if (!isPlaying) return;
    if (currentScene.type === "video") {
      pauseForMedia();
    }

    const timer = window.setTimeout(() => {
      if (sceneIndex < MOVIE_SCENES.length - 1) {
        setSceneIndex((i) => i + 1);
      } else {
        setIsPlaying(false);
      }
    }, currentScene.durationMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, sceneIndex, currentScene, pauseForMedia]);

  const handleReplay = () => {
    setSceneIndex(0);
    setIsPlaying(true);
  };

  return (
    <ChapterTransition chapter={chapter}>
      <div className="mx-auto max-w-5xl px-6 md:px-10">
        {/* Cinema Screening Frame */}
        <div className="relative overflow-hidden rounded-2xl border border-[#C9A878]/25 bg-[#050508] shadow-[0_35px_90px_rgba(0,0,0,0.9)]">
          {/* Top & Bottom Letterbox Bars */}
          <div className="h-7 w-full bg-black sm:h-10" />

          <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden bg-[#08080c]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentScene.id}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.85, ease: "easeInOut" }}
                className="relative flex h-full w-full items-center justify-center"
              >
                {currentScene.mediaSrc && currentScene.type === "image" && (
                  <Image
                    src={currentScene.mediaSrc}
                    alt={currentScene.headline}
                    fill
                    sizes="(max-width: 768px) 92vw, 960px"
                    className="object-cover opacity-55"
                  />
                )}

                {currentScene.mediaSrc && currentScene.type === "video" && (
                  <video
                    src={currentScene.mediaSrc}
                    autoPlay={isPlaying}
                    playsInline
                    onPlay={pauseForMedia}
                    className="h-full w-full object-cover opacity-75"
                  />
                )}

                <div className="relative z-10 max-w-2xl px-6 text-center">
                  <span className="text-[10px] tracking-[0.34em] uppercase text-[#C9A878]">
                    {MOVIE_CONFIG.tagline}
                  </span>
                  <h3 className="mt-3 font-editorial text-3xl font-light tracking-[0.08em] text-[#F0E8DE] sm:text-5xl">
                    {currentScene.headline}
                  </h3>
                  {currentScene.subline && (
                    <p className="mt-3 text-xs leading-relaxed text-[#F0E8DE]/75 sm:text-sm">
                      {currentScene.subline}
                    </p>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Film Grain */}
            <div className="film-grain pointer-events-none absolute inset-0 opacity-20" />
          </div>

          <div className="h-7 w-full bg-black sm:h-10" />
        </div>

        {/* Trailer Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="flex items-center gap-2 rounded-full bg-[#C9A878] px-5 py-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#09090D] transition-colors hover:bg-[#dfc092]"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause Trailer</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>{sceneIndex > 0 ? "Resume" : "Play Trailer"}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="flex items-center gap-1.5 rounded-full border border-[#C9A878]/30 px-4 py-2 text-xs text-[#C9A878] hover:border-[#C9A878]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#85818A]">
            <Film className="h-3.5 w-3.5 text-[#C9A878]" />
            <span>
              Scene {sceneIndex + 1} / {MOVIE_SCENES.length}
            </span>
          </div>
        </div>
      </div>
    </ChapterTransition>
  );
}
