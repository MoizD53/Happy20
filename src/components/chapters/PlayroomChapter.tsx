"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Gamepad2,
  HelpCircle,
  KeyRound,
  Layers,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";
import { PLAYROOM_GAMES, PlayroomGameMeta } from "@/content/playroom";
import { playroomAudio } from "@/lib/playroomAudio";
import { ChapterTransition } from "@/components/chapters/ChapterTransition";
import { KnowUsQuiz } from "@/components/chapters/playroom/KnowUsQuiz";
import { MemoryMatch } from "@/components/chapters/playroom/MemoryMatch";
import { CatchMoments } from "@/components/chapters/playroom/CatchMoments";
import { UnlockSecret } from "@/components/chapters/playroom/UnlockSecret";
import { PicturePuzzleGate } from "@/components/chapters/playroom/PicturePuzzleGate";

type GameId = PlayroomGameMeta["id"];

interface PlayroomProgress {
  puzzleUnlocked: boolean;
  quizBest: number | null;
  quizTotal: number;
  memoryBestMoves: number | null;
  catchBestScore: number | null;
  secretUnlocked: boolean;
}

const DEFAULT_PROGRESS: PlayroomProgress = {
  puzzleUnlocked: false,
  quizBest: null,
  quizTotal: 6,
  memoryBestMoves: null,
  catchBestScore: null,
  secretUnlocked: false,
};

const STORAGE_KEY = "rudraa_playroom_session_v1";

const GAME_ICONS: Record<GameId, typeof HelpCircle> = {
  quiz: HelpCircle,
  memory: Layers,
  catch: Sparkles,
  secret: KeyRound,
};

export function PlayroomChapter() {
  const chapter = CHAPTERS[7]; // 08. The Playroom
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState<PlayroomProgress>(() => {
    if (typeof window === "undefined") return DEFAULT_PROGRESS;
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        return {
          ...DEFAULT_PROGRESS,
          ...(JSON.parse(saved) as Partial<PlayroomProgress>),
          puzzleUnlocked: false,
        };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_PROGRESS;
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  }, [progress]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    playroomAudio.setMuted(next);
    if (!next) playroomAudio.play("click");
  };

  const completedCount = [
    progress.quizBest !== null,
    progress.memoryBestMoves !== null,
    progress.catchBestScore !== null,
    progress.secretUnlocked,
  ].filter(Boolean).length;

  const getGameStatusLabel = (id: GameId): string => {
    switch (id) {
      case "quiz":
        return progress.quizBest !== null
          ? `Best: ${progress.quizBest} / ${progress.quizTotal}`
          : "Not played yet";
      case "memory":
        return progress.memoryBestMoves !== null
          ? `Best: ${progress.memoryBestMoves} moves`
          : "Not played yet";
      case "catch":
        return progress.catchBestScore !== null
          ? `High Score: ${progress.catchBestScore}`
          : "Not played yet";
      case "secret":
        return progress.secretUnlocked ? "Vault Unsealed" : "3 Clues Locked";
    }
  };

  const isGameCompleted = (id: GameId): boolean => {
    switch (id) {
      case "quiz":
        return progress.quizBest !== null;
      case "memory":
        return progress.memoryBestMoves !== null;
      case "catch":
        return progress.catchBestScore !== null;
      case "secret":
        return progress.secretUnlocked;
    }
  };

  const activeMeta = PLAYROOM_GAMES.find((g) => g.id === activeGame) ?? null;

  return (
    <ChapterTransition
      chapter={chapter}
      className="bg-gradient-to-b from-[#091316] via-[#0B171A] to-[#17110D]"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div className="relative overflow-hidden rounded-3xl border border-[#C9A878]/24 bg-gradient-to-br from-[#102025]/92 via-[#091316]/96 to-[#070E10]/98 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:p-8 md:p-10">
          {/* Subtle luxury teal & gold ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-[#172E35]/45 blur-3xl"
          />

          {/* Top Arcade Bar */}
          <div className="relative mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#C9A878]/15 pb-5">
            <div className="flex items-center gap-3">
              {activeGame ? (
                <button
                  type="button"
                  onClick={() => {
                    playroomAudio.play("click");
                    setActiveGame(null);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A878]/30 bg-[#141019] px-4 py-1.5 text-xs tracking-[0.18em] uppercase text-[#F0E8DE] transition hover:border-[#C9A878] hover:text-[#C9A878]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  All Games
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A878]/25 bg-[#C9A878]/10 px-3.5 py-1.5 text-[11px] tracking-[0.22em] uppercase text-[#C9A878]">
                  <Gamepad2 className="h-3.5 w-3.5" />
                  Private Arcade
                </div>
              )}

              {activeMeta && (
                <span className="font-editorial text-lg text-[#F0E8DE] sm:text-xl">
                  {activeMeta.number}. {activeMeta.title}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A878]/20 bg-[#09090D]/70 px-3.5 py-1.5 text-[11px] tracking-[0.18em] uppercase text-[#F0E8DE]/85">
                <Trophy className="h-3.5 w-3.5 text-[#C9A878]" />
                <span>{completedCount} / 4 Played</span>
              </div>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A878]/25 bg-[#09090D]/70 text-[#C9A878] transition hover:border-[#C9A878]/60"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4 text-[#85818A]" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!progress.puzzleUnlocked ? (
              <motion.div
                key="picture-puzzle-gate"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <PicturePuzzleGate
                  onUnlock={() =>
                    setProgress((prev) => ({
                      ...prev,
                      puzzleUnlocked: true,
                    }))
                  }
                />
              </motion.div>
            ) : !activeGame ? (
              <motion.div
                key="playroom-hub"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
                  {PLAYROOM_GAMES.map((game) => {
                    const Icon = GAME_ICONS[game.id];
                    const done = isGameCompleted(game.id);
                    return (
                      <button
                        key={game.id}
                        type="button"
                        onClick={() => {
                          playroomAudio.play("click");
                          setActiveGame(game.id);
                        }}
                        className="group relative flex flex-col justify-between rounded-2xl border border-[#C9A878]/22 bg-gradient-to-br from-[#172E35]/85 via-[#102025]/95 to-[#091316] p-6 text-left transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A878]/60 hover:shadow-[0_12px_40px_rgba(201,168,120,0.14)]"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] tracking-[0.26em] uppercase text-[#C9A878]">
                              Game {game.number} &middot; {game.badge}
                            </span>
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A878]/25 bg-[#C9A878]/10 text-[#C9A878] transition group-hover:border-[#C9A878]/60 group-hover:bg-[#C9A878]/20">
                              <Icon className="h-4 w-4" />
                            </span>
                          </div>

                          <h3 className="mt-4 font-editorial text-2xl text-[#F0E8DE] transition group-hover:text-[#C9A878] sm:text-3xl">
                            {game.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#85818A] group-hover:text-[#F0E8DE]/75">
                            {game.subtitle}
                          </p>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-[#C9A878]/12 pt-4">
                          <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] uppercase text-[#F0E8DE]/70">
                            {done && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#C9A878]" />
                            )}
                            {getGameStatusLabel(game.id)}
                          </span>
                          <span className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#C9A878] transition group-hover:translate-x-1">
                            Play &rarr;
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={activeGame}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                {activeGame === "quiz" && (
                  <KnowUsQuiz
                    bestScore={progress.quizBest}
                    onComplete={(score, total) =>
                      setProgress((prev) => ({
                        ...prev,
                        quizBest:
                          prev.quizBest === null
                            ? score
                            : Math.max(prev.quizBest, score),
                        quizTotal: total,
                      }))
                    }
                    onBack={() => setActiveGame(null)}
                  />
                )}

                {activeGame === "memory" && (
                  <MemoryMatch
                    bestMoves={progress.memoryBestMoves}
                    onComplete={(moves) =>
                      setProgress((prev) => ({
                        ...prev,
                        memoryBestMoves:
                          prev.memoryBestMoves === null
                            ? moves
                            : Math.min(prev.memoryBestMoves, moves),
                      }))
                    }
                    onBack={() => setActiveGame(null)}
                  />
                )}

                {activeGame === "catch" && (
                  <CatchMoments
                    bestScore={progress.catchBestScore}
                    onComplete={(score) =>
                      setProgress((prev) => ({
                        ...prev,
                        catchBestScore:
                          prev.catchBestScore === null
                            ? score
                            : Math.max(prev.catchBestScore, score),
                      }))
                    }
                    onBack={() => setActiveGame(null)}
                  />
                )}

                {activeGame === "secret" && (
                  <UnlockSecret
                    alreadyUnlocked={progress.secretUnlocked}
                    onComplete={() =>
                      setProgress((prev) => ({
                        ...prev,
                        secretUnlocked: true,
                      }))
                    }
                    onBack={() => setActiveGame(null)}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </ChapterTransition>
  );
}
