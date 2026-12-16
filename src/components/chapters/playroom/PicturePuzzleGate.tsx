"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Sparkles, Unlock } from "lucide-react";
import { playroomAudio } from "@/lib/playroomAudio";

const COLS = 3;
const ROWS = 4;
const TOTAL_PIECES = COLS * ROWS; // 12 pieces
const PUZZLE_IMAGE_SRC = "/images/playroom/puzzle-photo.jpg?v=2";

interface PicturePuzzleGateProps {
  onUnlock: () => void;
}

function createShuffledBoard(): number[] {
  const arr = Array.from({ length: TOTAL_PIECES }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure it never starts already solved
  if (arr.every((val, idx) => val === idx)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

const GOLDEN_PARTICLES = Array.from({ length: 16 }, (_, idx) => ({
  id: idx,
  left: `${8 + ((idx * 17) % 84)}%`,
  top: `${10 + ((idx * 23) % 78)}%`,
  delay: (idx % 5) * 0.25,
  duration: 2.2 + (idx % 4) * 0.45,
}));

export function PicturePuzzleGate({ onUnlock }: PicturePuzzleGateProps) {
  const [phase, setPhase] = useState<"preview" | "playing" | "completed">(
    "preview"
  );
  const [board, setBoard] = useState<number[]>(() => createShuffledBoard());
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);

  // Pointer drag state
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [dragState, setDragState] = useState<{
    fromSlot: number;
    overSlot: number | null;
    dx: number;
    dy: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  // Brief preview of complete image, then shuffle into puzzle
  useEffect(() => {
    if (phase !== "preview") return;
    const timer = window.setTimeout(() => {
      playroomAudio.play("flip");
      setPhase("playing");
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const placedCount = board.filter((pieceId, slotIdx) => pieceId === slotIdx).length;

  const swapSlots = useCallback(
    (slotA: number, slotB: number) => {
      if (slotA === slotB || phase !== "playing") return;

      setBoard((prev) => {
        const next = [...prev];
        [next[slotA], next[slotB]] = [next[slotB], next[slotA]];

        const nowCorrectA = next[slotA] === slotA;
        const nowCorrectB = next[slotB] === slotB;
        const allSolved = next.every((val, idx) => val === idx);

        if (allSolved) {
          playroomAudio.play("win");
          window.setTimeout(() => setPhase("completed"), 280);
        } else if (nowCorrectA || nowCorrectB) {
          playroomAudio.play("match");
        } else {
          playroomAudio.play("flip");
        }

        return next;
      });
    },
    [phase]
  );

  const getSlotAtPoint = (clientX: number, clientY: number): number | null => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }
    const col = Math.min(
      COLS - 1,
      Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * COLS))
    );
    const row = Math.min(
      ROWS - 1,
      Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * ROWS))
    );
    return row * COLS + col;
  };

  const handlePointerDown = (
    slotIdx: number,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (phase !== "playing") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState({
      fromSlot: slotIdx,
      overSlot: slotIdx,
      dx: 0,
      dy: 0,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState || phase !== "playing") return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    const moved = dragState.moved || Math.hypot(dx, dy) > 6;
    const overSlot = getSlotAtPoint(e.clientX, e.clientY);
    setDragState((prev) =>
      prev ? { ...prev, dx, dy, moved, overSlot } : null
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState || phase !== "playing") return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const { fromSlot, moved } = dragState;
    const targetSlot = getSlotAtPoint(e.clientX, e.clientY);
    setDragState(null);

    if (moved && targetSlot !== null && targetSlot !== fromSlot) {
      setSelectedSlot(null);
      swapSlots(fromSlot, targetSlot);
      return;
    }

    // Tap-to-swap fallback for effortless touch/click interaction
    if (!moved) {
      if (selectedSlot === null) {
        playroomAudio.play("click");
        setSelectedSlot(fromSlot);
      } else if (selectedSlot === fromSlot) {
        setSelectedSlot(null);
      } else {
        const first = selectedSlot;
        setSelectedSlot(null);
        swapSlots(first, fromSlot);
      }
    }
  };

  return (
    <div className="mx-auto max-w-xl text-center">
      {/* Mandatory Gate Header */}
      <div className="mb-6">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C9A878]/30 bg-[#C9A878]/10 px-4 py-1.5 text-[10px] tracking-[0.26em] uppercase text-[#C9A878]">
          {phase === "completed" ? (
            <>
              <Unlock className="h-3.5 w-3.5" />
              <span>Memory Reconstructed</span>
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" />
              <span>Playroom Lock &middot; Piece the Moment</span>
            </>
          )}
        </div>

        <h3 className="font-editorial text-2xl text-[#F0E8DE] sm:text-3xl">
          {phase === "preview"
            ? "Hold This Moment in Mind..."
            : phase === "playing"
              ? "Reconstruct the Photograph"
              : "Every Piece in Its Place"}
        </h3>

        {phase === "playing" && (
          <p className="mt-2 text-xs leading-relaxed text-[#85818A] sm:text-sm">
            Drag and swap the 12 pieces into their rightful places to unlock
            all four games.
          </p>
        )}
      </div>

      {/* Progress Bar (during play) */}
      {phase === "playing" && (
        <div className="mx-auto mb-5 max-w-sm">
          <div className="mb-2 flex items-center justify-between text-[11px] tracking-[0.2em] uppercase">
            <span className="text-[#C9A878]">
              {placedCount} / {TOTAL_PIECES} pieces placed
            </span>
            <span className="text-[#85818A]">Drag or tap to swap</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-[#F0E8DE]/10">
            <motion.div
              className="h-full bg-gradient-to-r from-[#C9A878] to-[#e7cca2]"
              initial={false}
              animate={{ width: `${(placedCount / TOTAL_PIECES) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}

      {/* Puzzle Stage */}
      <div className="relative mx-auto w-full max-w-[320px] sm:max-w-[350px]">
        <AnimatePresence mode="wait">
          {phase === "preview" && (
            <motion.div
              key="puzzle-preview"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.55 }}
              className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#C9A878]/45 shadow-[0_0_45px_rgba(201,168,120,0.18)]"
            >
              <img
                src={PUZZLE_IMAGE_SRC}
                alt="Complete photograph preview"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#09090D]/90 via-[#09090D]/40 to-transparent p-4">
                <span className="text-[10px] tracking-[0.26em] uppercase text-[#C9A878]">
                  Shuffling in a moment...
                </span>
              </div>
            </motion.div>
          )}

          {phase === "playing" && (
            <motion.div
              key="puzzle-grid"
              ref={boardRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45 }}
              className="relative grid aspect-[3/4] w-full grid-cols-3 grid-rows-4 gap-1 rounded-2xl border border-[#C9A878]/30 bg-[#09090D] p-1.5 shadow-[0_16px_50px_rgba(0,0,0,0.55)] select-none"
            >
              {board.map((pieceId, slotIdx) => {
                const origCol = pieceId % COLS;
                const origRow = Math.floor(pieceId / COLS);
                const isCorrect = pieceId === slotIdx;
                const isSelected = selectedSlot === slotIdx;
                const isDraggingThis = dragState?.fromSlot === slotIdx;
                const isDropTarget =
                  dragState !== null &&
                  dragState.moved &&
                  dragState.overSlot === slotIdx &&
                  dragState.fromSlot !== slotIdx;

                return (
                  <button
                    key={`slot-${slotIdx}`}
                    type="button"
                    onPointerDown={(e) => handlePointerDown(slotIdx, e)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    aria-label={`Puzzle piece ${slotIdx + 1}`}
                    style={{
                      backgroundImage: `url(${PUZZLE_IMAGE_SRC})`,
                      backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                      backgroundPosition: `${(origCol / (COLS - 1)) * 100}% ${(origRow / (ROWS - 1)) * 100}%`,
                      transform: isDraggingThis
                        ? `translate3d(${dragState.dx}px, ${dragState.dy}px, 0) scale(1.06)`
                        : undefined,
                    }}
                    className={`relative h-full w-full touch-none overflow-hidden rounded-md transition-shadow focus:outline-none ${
                      isDraggingThis
                        ? "z-30 cursor-grabbing ring-2 ring-[#C9A878] shadow-[0_14px_30px_rgba(0,0,0,0.75)]"
                        : isDropTarget
                          ? "z-20 ring-2 ring-[#F0E8DE] brightness-110"
                          : isSelected
                            ? "z-20 cursor-grab ring-2 ring-[#C9A878] shadow-[0_0_18px_rgba(201,168,120,0.45)]"
                            : isCorrect
                              ? "cursor-grab border border-[#C9A878]/85 shadow-[inset_0_0_14px_rgba(201,168,120,0.28)]"
                              : "cursor-grab border border-[#F0E8DE]/15 hover:border-[#C9A878]/50"
                    }`}
                  >
                    {isCorrect && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1 right-1 h-2 w-2 rounded-full bg-[#C9A878] shadow-[0_0_8px_#C9A878]"
                      />
                    )}
                  </button>
                );
              })}
            </motion.div>
          )}

          {phase === "completed" && (
            <motion.div
              key="puzzle-completed"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#C9A878] shadow-[0_0_60px_rgba(201,168,120,0.3)]"
            >
              <img
                src={PUZZLE_IMAGE_SRC}
                alt="Completed photograph"
                className="h-full w-full object-cover"
              />
              {/* Subtle golden reveal particles */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                {GOLDEN_PARTICLES.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ opacity: 0, y: 12, scale: 0.5 }}
                    animate={{
                      opacity: [0, 0.9, 0],
                      y: [12, -24],
                      scale: [0.6, 1.15, 0.7],
                    }}
                    transition={{
                      duration: p.duration,
                      delay: p.delay,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                    style={{ left: p.left, top: p.top }}
                    className="absolute h-1.5 w-1.5 rounded-full bg-[#C9A878] shadow-[0_0_10px_#C9A878]"
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Completion Message & Unlock All Games Button */}
      {phase === "completed" && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="mt-7 space-y-5"
        >
          <p className="mx-auto max-w-md font-editorial text-xl leading-relaxed text-[#F0E8DE] sm:text-2xl">
            You put every little piece back together. Now, let&apos;s see how
            well you know us. ❤️
          </p>

          <button
            type="button"
            onClick={() => {
              playroomAudio.play("unlock");
              onUnlock();
            }}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#C9A878] bg-gradient-to-r from-[#C9A878]/25 via-[#C9A878]/35 to-[#C9A878]/25 px-8 py-3 text-xs font-semibold tracking-[0.24em] uppercase text-[#F0E8DE] shadow-[0_0_30px_rgba(201,168,120,0.28)] transition hover:scale-[1.02] hover:bg-[#C9A878]/40"
          >
            <Sparkles className="h-4 w-4 text-[#C9A878]" />
            UNLOCK ALL GAMES
          </button>
        </motion.div>
      )}
    </div>
  );
}
