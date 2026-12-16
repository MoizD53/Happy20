"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import { MEMORY_MATCH_CARDS, MemoryCardItem } from "@/content/playroom";
import { playroomAudio } from "@/lib/playroomAudio";

const MAX_TIME_SECONDS = 30;
const MATCH_BONUS_SECONDS = 3;
const MISMATCH_PENALTY_SECONDS = 2;

interface DeckCard extends MemoryCardItem {
  uid: string;
  matched: boolean;
}

interface TimeEffect {
  id: number;
  type: "plus" | "minus";
  delta: number;
}

interface MemoryMatchProps {
  bestMoves: number | null;
  onComplete: (moves: number, seconds: number) => void;
  onBack: () => void;
}

function buildShuffledDeck(): DeckCard[] {
  const doubled = [...MEMORY_MATCH_CARDS, ...MEMORY_MATCH_CARDS].map(
    (card, idx) => ({
      ...card,
      uid: `${card.id}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      matched: false,
    })
  );
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function MemoryMatch({
  bestMoves,
  onComplete,
  onBack,
}: MemoryMatchProps) {
  const [deck, setDeck] = useState<DeckCard[]>(() => buildShuffledDeck());
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(MAX_TIME_SECONDS);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [timeEffect, setTimeEffect] = useState<TimeEffect | null>(null);

  const lockRef = useRef(false);
  const timeoutRef = useRef<number | null>(null);
  const effectTimeoutRef = useRef<number | null>(null);
  const timeLeftRef = useRef(MAX_TIME_SECONDS);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  const matchedPairs = deck.filter((c) => c.matched).length / 2;
  const totalPairs = MEMORY_MATCH_CARDS.length;

  const triggerTimeEffect = (type: "plus" | "minus", delta: number) => {
    if (effectTimeoutRef.current) {
      window.clearTimeout(effectTimeoutRef.current);
    }
    setTimeEffect({ id: Date.now() + Math.random(), type, delta });
    effectTimeoutRef.current = window.setTimeout(() => {
      setTimeEffect(null);
    }, 1050);
  };

  // Shared 30-second countdown timer
  useEffect(() => {
    if (!started || completed || timedOut) return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
          lockRef.current = true;
          playroomAudio.play("wrong");
          setTimedOut(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [started, completed, timedOut]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      if (effectTimeoutRef.current) window.clearTimeout(effectTimeoutRef.current);
    };
  }, []);

  const handleCardClick = (card: DeckCard) => {
    if (lockRef.current || completed || timedOut) return;
    if (card.matched || flippedUids.includes(card.uid)) return;

    if (!started) setStarted(true);
    playroomAudio.play("flip");

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      lockRef.current = true;
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const firstCard = deck.find((c) => c.uid === nextFlipped[0]);
      const secondCard = deck.find((c) => c.uid === nextFlipped[1]);

      if (firstCard && secondCard && firstCard.id === secondCard.id) {
        timeoutRef.current = window.setTimeout(() => {
          if (timeLeftRef.current <= 0) return;
          playroomAudio.play("match");

          // Award extra time capped at 30 seconds
          setTimeLeft((prev) =>
            Math.min(MAX_TIME_SECONDS, prev + MATCH_BONUS_SECONDS)
          );
          triggerTimeEffect("plus", MATCH_BONUS_SECONDS);

          setDeck((prev) => {
            const updated = prev.map((c) =>
              c.id === firstCard.id ? { ...c, matched: true } : c
            );
            const allDone = updated.every((c) => c.matched);
            if (allDone) {
              playroomAudio.play("win");
              setCompleted(true);
              onComplete(
                nextMoves,
                Math.max(0, MAX_TIME_SECONDS - timeLeftRef.current)
              );
            }
            return updated;
          });
          setFlippedUids([]);
          lockRef.current = false;
        }, 380);
      } else {
        timeoutRef.current = window.setTimeout(() => {
          playroomAudio.play("wrong");
          triggerTimeEffect("minus", MISMATCH_PENALTY_SECONDS);

          setTimeLeft((prev) => {
            const next = Math.max(0, prev - MISMATCH_PENALTY_SECONDS);
            if (next === 0) {
              setTimedOut(true);
              lockRef.current = true;
            }
            return next;
          });

          setFlippedUids([]);
          if (timeLeftRef.current - MISMATCH_PENALTY_SECONDS > 0) {
            lockRef.current = false;
          }
        }, 720);
      }
    }
  };

  const handleRestart = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    if (effectTimeoutRef.current) window.clearTimeout(effectTimeoutRef.current);
    lockRef.current = false;
    playroomAudio.play("click");
    setDeck(buildShuffledDeck());
    setFlippedUids([]);
    setMoves(0);
    setTimeLeft(MAX_TIME_SECONDS);
    timeLeftRef.current = MAX_TIME_SECONDS;
    setStarted(false);
    setCompleted(false);
    setTimedOut(false);
    setTimeEffect(null);
  };

  return (
    <div className="mx-auto max-w-3xl">
      {/* HUD */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C9A878]/18 bg-[#0e0b11]/80 px-4 py-3 text-xs tracking-[0.2em] uppercase">
        <span className="text-[#C9A878]">
          Pairs: {matchedPairs} / {totalPairs}
        </span>

        <span className="text-[#F0E8DE]/80">
          Moves: <strong className="text-[#C9A878]">{moves}</strong>
        </span>

        {/* Shared 30s Timer with ❤️ / 💔 Feedback */}
        <div className="relative flex items-center gap-2">
          <span className="text-[#F0E8DE]/80">
            Time:{" "}
            <strong
              className={
                timeLeft <= 8 ? "text-[#A87880]" : "text-[#C9A878]"
              }
            >
              {timeLeft}s
            </strong>
          </span>

          <div className="relative flex h-6 w-14 items-center justify-start">
            <AnimatePresence mode="popLayout">
              {timeEffect && timeEffect.type === "plus" && (
                <motion.span
                  key={timeEffect.id}
                  initial={{ opacity: 0, y: 6, scale: 0.6 }}
                  animate={{ opacity: 1, y: -5, scale: 1.15 }}
                  exit={{ opacity: 0, y: -14, scale: 0.9 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold tracking-normal text-[#F0E8DE] drop-shadow-[0_0_10px_rgba(201,168,120,0.65)]"
                >
                  <span>❤️</span>
                  <span className="text-[#C9A878]">+{timeEffect.delta}s</span>
                </motion.span>
              )}

              {timeEffect && timeEffect.type === "minus" && (
                <motion.span
                  key={timeEffect.id}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{
                    opacity: 1,
                    x: [0, -5, 5, -3, 3, 0],
                    rotate: [0, -10, 10, -5, 0],
                    scale: 1.12,
                  }}
                  exit={{ opacity: 0, y: 6, scale: 0.85 }}
                  transition={{ duration: 0.42, ease: "easeInOut" }}
                  className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold tracking-normal text-[#A87880] drop-shadow-[0_0_10px_rgba(168,120,128,0.55)]"
                >
                  <span>💔</span>
                  <span>-{timeEffect.delta}s</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A878]/30 px-3 py-1 text-[10px] text-[#F0E8DE]/85 transition hover:border-[#C9A878] hover:text-[#C9A878]"
        >
          <RotateCcw className="h-3 w-3" />
          Restart
        </button>
      </div>

      {/* Card Grid */}
      <div className="relative grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4">
        {deck.map((card) => {
          const isFlipped = card.matched || flippedUids.includes(card.uid);
          return (
            <button
              key={card.uid}
              type="button"
              disabled={timedOut || completed}
              onClick={() => handleCardClick(card)}
              aria-label={isFlipped ? card.title : "Hidden romantic memory card"}
              className="group relative aspect-[3/4] w-full [perspective:950px] focus:outline-none disabled:cursor-default"
            >
              <div
                className="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]"
                style={{
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                {/* Card Back — Romantic Midnight Wine & Champagne Gold */}
                <div className="absolute inset-0 overflow-hidden rounded-xl border border-[#C9A878]/30 bg-gradient-to-br from-[#26111e] via-[#120911] to-[#09090d] p-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-colors duration-300 [backface-visibility:hidden] group-hover:border-[#C9A878]/65">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(201,168,120,0.16),transparent_68%)] opacity-80 transition-opacity group-hover:opacity-100"
                  />
                  <div className="relative flex h-full w-full flex-col items-center justify-center rounded-lg border border-[#C9A878]/20">
                    <span
                      aria-hidden="true"
                      className="absolute top-2 left-2.5 text-[10px] text-[#C9A878]/65"
                    >
                      ✨
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute right-2.5 bottom-2 text-[10px] text-[#C9A878]/65"
                    >
                      🌙
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-3xl drop-shadow-[0_0_14px_rgba(201,168,120,0.35)] transition-transform duration-300 group-hover:scale-110 sm:text-4xl"
                    >
                      💌
                    </span>
                    <span className="mt-2 text-[9px] tracking-[0.26em] uppercase text-[#C9A878]/75">
                      For You
                    </span>
                  </div>
                </div>

                {/* Card Front — Large Centered Love Emoji */}
                <div
                  className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-xl border bg-gradient-to-br from-[#1f0f1a] via-[#110911] to-[#09090d] p-3 [backface-visibility:hidden] [transform:rotateY(180deg)] ${
                    card.matched
                      ? "border-[#C9A878] shadow-[0_0_26px_rgba(201,168,120,0.32)]"
                      : "border-[#C9A878]/45"
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                      card.matched
                        ? "bg-[radial-gradient(circle_at_50%_45%,rgba(201,168,120,0.24),rgba(168,120,128,0.1)_48%,transparent_75%)] opacity-100"
                        : "bg-[radial-gradient(circle_at_50%_45%,rgba(201,168,120,0.14),transparent_70%)] opacity-90"
                    }`}
                  />

                  {card.matched && (
                    <motion.span
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 260, damping: 16 }}
                      aria-hidden="true"
                      className="absolute top-2 right-2.5 text-xs"
                    >
                      ✨
                    </motion.span>
                  )}

                  <motion.span
                    animate={
                      card.matched
                        ? { y: [0, -4, 0], scale: [1, 1.08, 1] }
                        : isFlipped
                          ? { scale: [0.85, 1.05, 1] }
                          : { scale: 1 }
                    }
                    transition={
                      card.matched
                        ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                        : { duration: 0.35, ease: "easeOut" }
                    }
                    className="relative z-10 text-5xl drop-shadow-[0_4px_16px_rgba(201,168,120,0.28)] sm:text-6xl"
                  >
                    {card.emoji}
                  </motion.span>

                  <div className="relative z-10 mt-3 text-center">
                    <p className="font-editorial text-xs tracking-wide text-[#F0E8DE] sm:text-sm">
                      {card.title}
                    </p>
                    <p className="text-[9px] tracking-[0.18em] uppercase text-[#C9A878]/75">
                      {card.caption}
                    </p>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Time's Up End Screen */}
      {timedOut && !completed && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-7 rounded-2xl border border-[#A87880]/45 bg-gradient-to-b from-[#1a0e16]/95 to-[#0d0a10]/95 p-6 text-center shadow-[0_0_40px_rgba(168,120,128,0.15)]"
        >
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#A87880]/45 bg-[#A87880]/15 text-xl">
            💔
          </div>
          <h4 className="font-editorial text-2xl text-[#F0E8DE] sm:text-3xl">
            Time&apos;s Up!
          </h4>
          <p className="mt-2 text-sm text-[#F0E8DE]/75">
            You paired <strong className="text-[#C9A878]">{matchedPairs}</strong>{" "}
            of {totalPairs} hearts in{" "}
            <strong className="text-[#C9A878]">{moves}</strong> moves. Want
            another round?
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="rounded-full border border-[#C9A878]/45 bg-[#C9A878]/18 px-5 py-2 text-xs tracking-[0.18em] uppercase text-[#F0E8DE] transition hover:bg-[#C9A878]/30"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => {
                playroomAudio.play("click");
                onBack();
              }}
              className="rounded-full border border-[#F0E8DE]/15 px-5 py-2 text-xs tracking-[0.18em] uppercase text-[#F0E8DE]/80 transition hover:border-[#C9A878]/35"
            >
              Back to Playroom
            </button>
          </div>
        </motion.div>
      )}

      {/* Completion Celebration */}
      {completed && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-7 rounded-2xl border border-[#C9A878]/40 bg-gradient-to-b from-[#1a0e18]/95 to-[#0d0a10]/95 p-6 text-center shadow-[0_0_40px_rgba(201,168,120,0.14)]"
        >
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#C9A878]/45 bg-[#C9A878]/15 text-[#C9A878]">
            <Sparkles className="h-5 w-5" />
          </div>
          <h4 className="font-editorial text-2xl text-[#F0E8DE] sm:text-3xl">
            You found every little piece of love! ❤️
          </h4>
          <p className="mt-2 text-sm text-[#F0E8DE]/75">
            Matched all {totalPairs} pairs in{" "}
            <strong className="text-[#C9A878]">{moves}</strong> moves with{" "}
            <strong className="text-[#C9A878]">{timeLeft}s</strong> left.
            {bestMoves !== null &&
              ` Session best: ${Math.min(bestMoves, moves)} moves.`}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="rounded-full border border-[#C9A878]/45 bg-[#C9A878]/18 px-5 py-2 text-xs tracking-[0.18em] uppercase text-[#F0E8DE] transition hover:bg-[#C9A878]/30"
            >
              Play Again
            </button>
            <button
              type="button"
              onClick={() => {
                playroomAudio.play("click");
                onBack();
              }}
              className="rounded-full border border-[#F0E8DE]/15 px-5 py-2 text-xs tracking-[0.18em] uppercase text-[#F0E8DE]/80 transition hover:border-[#C9A878]/35"
            >
              Back to Playroom
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
