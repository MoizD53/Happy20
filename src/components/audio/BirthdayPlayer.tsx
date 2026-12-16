"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Pause, Play, Volume2, VolumeX, AlertCircle } from "lucide-react";
import { useAudioPlayer } from "@/context/AudioContext";

export function BirthdayPlayer() {
  const {
    status,
    isPlaying,
    volume,
    hasInteracted,
    errorMessage,
    toggle,
    setVolume,
  } = useAudioPlayer();

  const [expanded, setExpanded] = useState(false);

  const statusLabel =
    status === "playing"
      ? "Playing"
      : status === "loading"
      ? "Loading..."
      : status === "error"
      ? "Unavailable"
      : "Paused";

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      {/* Subtle initial prompt before first interaction */}
      <AnimatePresence>
        {!hasInteracted && status === "paused" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.45 }}
            className="mb-2 flex justify-end"
          >
            <button
              type="button"
              onClick={() => void toggle()}
              className="rounded-full border border-[#C9A878]/30 bg-[#09090D]/85 px-3.5 py-1.5 text-[11px] tracking-[0.14em] text-[#F0E8DE]/85 backdrop-blur-md transition-colors hover:border-[#C9A878]/60 hover:text-[#C9A878]"
            >
              Play our birthday soundtrack
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Miniature Floating Player */}
      <div
        className="glass-midnight flex items-center gap-3 rounded-full px-3.5 py-2 transition-all duration-300"
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
      >
        <button
          type="button"
          onClick={() => void toggle()}
          aria-label={isPlaying ? "Pause birthday soundtrack" : "Play birthday soundtrack"}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C9A878]/40 bg-[#C9A878]/10 text-[#C9A878] transition-all hover:bg-[#C9A878] hover:text-[#09090D]"
        >
          {status === "error" ? (
            <AlertCircle className="h-3.5 w-3.5 text-[#A87880]" />
          ) : isPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5 translate-x-[1px]" />
          )}
        </button>

        {/* Track info + status */}
        <div className="flex flex-col pr-1">
          <div className="flex items-center gap-2">
            <span className="font-editorial text-sm tracking-wide text-[#F0E8DE]">
              Happy Birthday
            </span>
            {/* Subtle animated visualizer */}
            <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
              {[0.55, 1, 0.7, 0.9].map((scale, idx) => (
                <span
                  key={idx}
                  className={`w-[2px] rounded-full bg-[#C9A878] transition-all duration-300 ${
                    isPlaying ? "animate-pulse" : "opacity-30"
                  }`}
                  style={{
                    height: isPlaying ? `${Math.round(scale * 12)}px` : "4px",
                    animationDelay: `${idx * 140}ms`,
                  }}
                />
              ))}
            </span>
          </div>

          <span
            className="text-[10px] tracking-[0.18em] uppercase text-[#85818A]"
            title={errorMessage ?? undefined}
          >
            {statusLabel}
          </span>
        </div>

        {/* Volume Slider (always visible on click/expand on desktop, compact toggle on mobile) */}
        <div
          className={`flex items-center gap-2 overflow-hidden transition-all duration-300 ${
            expanded ? "max-w-[120px] opacity-100 pl-1" : "max-w-[90px] opacity-85 sm:max-w-0 sm:opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={() => setVolume(volume > 0 ? 0 : 0.6)}
            aria-label={volume === 0 ? "Unmute" : "Mute"}
            className="text-[#C9A878]/80 hover:text-[#C9A878]"
          >
            {volume === 0 ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            aria-label="Music volume"
            className="h-1 w-14 cursor-pointer accent-[#C9A878] sm:w-16"
          />
        </div>
      </div>
    </div>
  );
}
