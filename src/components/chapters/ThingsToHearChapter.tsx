"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MailOpen, Pause, Play, RotateCcw, Volume2, X } from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";
import { ENVELOPE_LETTERS, EnvelopeMessage } from "@/content/letters";
import { ChapterTransition } from "@/components/chapters/ChapterTransition";
import { useAudioPlayer } from "@/context/AudioContext";

export function ThingsToHearChapter() {
  const chapter = CHAPTERS[6]; // 07. Things I Want You to Hear
  const { pauseForMedia } = useAudioPlayer();

  const [selected, setSelected] = useState<EnvelopeMessage | null>(null);
  const [flapOpen, setFlapOpen] = useState(false);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [voiceError, setVoiceError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const openEnvelope = (env: EnvelopeMessage) => {
    setSelected(env);
    setFlapOpen(false);
    setVoicePlaying(false);
    setVoiceError(false);
    window.setTimeout(() => setFlapOpen(true), 220);
  };

  const closeEnvelope = () => {
    audioRef.current?.pause();
    setVoicePlaying(false);
    setFlapOpen(false);
    setSelected(null);
  };

  const toggleVoice = async () => {
    if (!selected?.voiceNoteSrc) return;

    if (!audioRef.current || audioRef.current.src !== selected.voiceNoteSrc) {
      audioRef.current?.pause();
      const audio = new Audio(selected.voiceNoteSrc);
      audio.onended = () => setVoicePlaying(false);
      audio.onerror = () => {
        setVoicePlaying(false);
        setVoiceError(true);
      };
      audioRef.current = audio;
    }

    if (voicePlaying) {
      audioRef.current.pause();
      setVoicePlaying(false);
    } else {
      pauseForMedia();
      setVoiceError(false);
      try {
        await audioRef.current.play();
        setVoicePlaying(true);
      } catch {
        setVoicePlaying(false);
        setVoiceError(true);
      }
    }
  };

  const replayVoice = async () => {
    if (!audioRef.current) {
      await toggleVoice();
      return;
    }
    pauseForMedia();
    audioRef.current.currentTime = 0;
    try {
      await audioRef.current.play();
      setVoicePlaying(true);
    } catch {
      setVoiceError(true);
    }
  };

  return (
    <ChapterTransition chapter={chapter}>
      <div className="mx-auto max-w-5xl px-6 md:px-10">
        <div className="grid gap-8 sm:grid-cols-2">
          {ENVELOPE_LETTERS.map((env, idx) => (
            <motion.button
              key={env.id}
              type="button"
              onClick={() => openEnvelope(env)}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.3 }}
              data-cursor="interactive"
              className="group relative flex flex-col items-center justify-center rounded-2xl border border-[#C9A878]/25 bg-gradient-to-br from-[#1b1218] to-[#0b090e] p-8 text-center shadow-[0_20px_50px_rgba(0,0,0,0.65)] transition-colors hover:border-[#C9A878]/60"
            >
              <span className="text-[10px] tracking-[0.28em] uppercase text-[#C9A878]/80">
                {env.occasionHint} &middot; 0{idx + 1}
              </span>

              <div className="my-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#C9A878]/35 bg-[#C9A878]/10 text-[#C9A878] transition-transform duration-300 group-hover:scale-110">
                <MailOpen className="h-6 w-6" />
              </div>

              <h3 className="font-handwritten text-3xl text-[#F0E8DE] sm:text-4xl">
                {env.label}
              </h3>

              {env.voiceNoteSrc && (
                <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#A87880]">
                  <Volume2 className="h-3 w-3" />
                  Voice Note Included
                </span>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* 3D Envelope Open Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeEnvelope}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-[#09090D]/90 p-5 backdrop-blur-lg"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, rotateX: 12 }}
              animate={{ scale: 1, opacity: 1, rotateX: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="perspective-stage relative w-full max-w-lg"
            >
              <div className="relative overflow-hidden rounded-2xl border border-[#C9A878]/35 bg-[#eadbc2] p-7 text-[#3a2618] shadow-[0_30px_90px_rgba(0,0,0,0.9)] sm:p-9">
                {/* Animated 3D Top Flap */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-24 w-full origin-top bg-gradient-to-b from-[#dfc9a2] to-[#eadbc2] transition-transform duration-700 ease-out"
                  style={{
                    clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                    transform: flapOpen ? "rotateX(170deg)" : "rotateX(0deg)",
                  }}
                />

                <button
                  type="button"
                  onClick={closeEnvelope}
                  aria-label="Close envelope"
                  className="relative z-10 float-right flex h-8 w-8 items-center justify-center rounded-full border border-[#6e5235]/30 text-[#4a321f] hover:bg-[#4a321f]/10"
                >
                  <X className="h-4 w-4" />
                </button>

                <span className="text-[10px] tracking-[0.26em] uppercase text-[#6e5235]">
                  {selected.occasionHint}
                </span>
                <h4 className="mt-1 font-handwritten text-4xl text-[#3a2618]">
                  {selected.label}
                </h4>

                <p className="mt-5 font-ink text-2xl leading-relaxed text-[#3a2618]/90">
                  {selected.message}
                </p>

                {/* Voice Note Player */}
                {selected.voiceNoteSrc && (
                  <div className="mt-6 rounded-xl border border-[#8c704c]/30 bg-[#dfd0b4] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => void toggleVoice()}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4e3522] text-[#f5ead4] hover:bg-[#3a2618]"
                      >
                        {voicePlaying ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4 translate-x-[1px]" />
                        )}
                      </button>

                      {/* Animated Waveform Bars */}
                      <div
                        className="flex h-8 flex-1 items-center justify-center gap-1"
                        aria-hidden="true"
                      >
                        {[0.4, 0.8, 0.55, 1, 0.65, 0.9, 0.45, 0.75, 0.5, 0.85].map(
                          (h, i) => (
                            <span
                              key={i}
                              className={`w-1 rounded-full bg-[#6b1d23] transition-all duration-300 ${
                                voicePlaying ? "animate-pulse" : "opacity-40"
                              }`}
                              style={{
                                height: voicePlaying
                                  ? `${Math.round(h * 26)}px`
                                  : "6px",
                                animationDelay: `${i * 90}ms`,
                              }}
                            />
                          )
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => void replayVoice()}
                        aria-label="Replay voice note"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#4e3522] hover:bg-[#4e3522]/10"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {voiceError && (
                      <p className="mt-2 text-[11px] text-[#6b1d23]">
                        Add {selected.voiceNoteSrc} under public/ to enable this
                        voice note.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ChapterTransition>
  );
}
