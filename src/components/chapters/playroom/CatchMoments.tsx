"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, RotateCcw, Sparkles } from "lucide-react";
import { CATCH_GAME_CONFIG } from "@/content/playroom";
import { playroomAudio } from "@/lib/playroomAudio";

const MAX_TIME_SECONDS = 30;
const BONUS_TIME_SECONDS = 2;
const PENALTY_TIME_SECONDS = 3;

interface FallingItem {
  id: number;
  x: number; // normalized 0..1
  y: number; // pixels
  vy: number;
  radius: number;
  isObstacle: boolean;
  kind: "heart" | "spark" | "crown" | "obstacle";
  points: number;
  rotation: number;
  vRot: number;
}

interface FloatingPopup {
  x: number;
  y: number;
  emoji: string;
  label: string;
  color: string;
  alpha: number;
  scale: number;
  isPenalty: boolean;
  age: number;
}

interface HudTimeEffect {
  id: number;
  type: "plus" | "minus";
  delta: number;
}

interface CatchMomentsProps {
  bestScore: number | null;
  onComplete: (score: number) => void;
  onBack: () => void;
}

export function CatchMoments({
  bestScore,
  onComplete,
  onBack,
}: CatchMomentsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const effectTimeoutRef = useRef<number | null>(null);
  const keysRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const [phase, setPhase] = useState<"ready" | "playing" | "ended">("ready");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(MAX_TIME_SECONDS);
  const [caughtCount, setCaughtCount] = useState(0);
  const [hudEffect, setHudEffect] = useState<HudTimeEffect | null>(null);

  const stateRef = useRef({
    basketX: 0.5, // normalized 0..1
    score: 0,
    caught: 0,
    remainingTime: MAX_TIME_SECONDS,
    items: [] as FallingItem[],
    popups: [] as FloatingPopup[],
    lastTime: 0,
    spawnTimer: 0,
    elapsed: 0,
    nextId: 1,
    shakeUntil: 0,
    ended: false,
  });

  const triggerHudEffect = useCallback((type: "plus" | "minus", delta: number) => {
    if (effectTimeoutRef.current) {
      window.clearTimeout(effectTimeoutRef.current);
    }
    setHudEffect({ id: Date.now() + Math.random(), type, delta });
    effectTimeoutRef.current = window.setTimeout(() => {
      setHudEffect(null);
    }, 950);
  }, []);

  const startGame = useCallback(() => {
    playroomAudio.play("click");
    stateRef.current = {
      basketX: 0.5,
      score: 0,
      caught: 0,
      remainingTime: MAX_TIME_SECONDS,
      items: [],
      popups: [],
      lastTime: performance.now(),
      spawnTimer: 0,
      elapsed: 0,
      nextId: 1,
      shakeUntil: 0,
      ended: false,
    };
    setScore(0);
    setCaughtCount(0);
    setTimeLeft(MAX_TIME_SECONDS);
    setHudEffect(null);
    setPhase("playing");
  }, []);

  useEffect(() => {
    return () => {
      if (effectTimeoutRef.current) {
        window.clearTimeout(effectTimeoutRef.current);
      }
    };
  }, []);

  // Keyboard controls
  useEffect(() => {
    if (phase !== "playing") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = true;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = false;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = false;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      keysRef.current = { left: false, right: false };
    };
  }, [phase]);

  // Main game loop
  useEffect(() => {
    if (phase !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const drawToken = (item: FallingItem, px: number, py: number) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(item.rotation * 0.35);

      const haloRadius = item.radius + 8;
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, haloRadius);

      if (item.isObstacle) {
        // Soft rose-red warning halo + large 💔 emoji
        grad.addColorStop(0, "rgba(168, 120, 128, 0.38)");
        grad.addColorStop(0.6, "rgba(168, 120, 128, 0.14)");
        grad.addColorStop(1, "rgba(168, 120, 128, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.font =
          "26px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("💔", 0, 1);
      } else {
        // Warm champagne-gold halo + large ❤️ emoji
        grad.addColorStop(0, "rgba(201, 168, 120, 0.42)");
        grad.addColorStop(0.6, "rgba(201, 168, 120, 0.14)");
        grad.addColorStop(1, "rgba(201, 168, 120, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        const size = item.kind === "crown" ? 29 : 25;
        ctx.font = `${size}px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("❤️", 0, 1);
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const st = stateRef.current;
      const dt = Math.min((now - st.lastTime) / 1000, 0.05);
      st.lastTime = now;
      st.elapsed += dt;
      st.remainingTime = Math.max(0, st.remainingTime - dt);

      const displaySeconds = Math.ceil(st.remainingTime);
      setTimeLeft(displaySeconds);

      if (st.remainingTime <= 0 && !st.ended) {
        st.ended = true;
        playroomAudio.play("win");
        setPhase("ended");
        onComplete(st.score);
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      // Basket movement via keyboard
      const speed = 0.85;
      if (keysRef.current.left) st.basketX -= speed * dt;
      if (keysRef.current.right) st.basketX += speed * dt;
      st.basketX = Math.max(0.09, Math.min(0.91, st.basketX));

      // Difficulty scaling (1.0 -> 2.15)
      const difficulty = 1 + (st.elapsed / MAX_TIME_SECONDS) * 1.15;
      const spawnInterval = Math.max(0.28, 0.72 / difficulty);

      st.spawnTimer += dt;
      if (st.spawnTimer >= spawnInterval) {
        st.spawnTimer = 0;
        const obstacleChance = Math.min(0.32, 0.18 + (difficulty - 1) * 0.14);
        const isObstacle = Math.random() < obstacleChance;

        if (isObstacle) {
          st.items.push({
            id: st.nextId++,
            x: 0.08 + Math.random() * 0.84,
            y: -22,
            vy: (135 + Math.random() * 75) * difficulty,
            radius: 17,
            isObstacle: true,
            kind: "obstacle",
            points: -CATCH_GAME_CONFIG.obstaclePenalty,
            rotation: 0,
            vRot: (Math.random() - 0.5) * 1.5,
          });
        } else {
          const roll = Math.random();
          const token =
            roll > 0.85
              ? CATCH_GAME_CONFIG.tokenLabels[2]
              : roll > 0.5
                ? CATCH_GAME_CONFIG.tokenLabels[1]
                : CATCH_GAME_CONFIG.tokenLabels[0];

          st.items.push({
            id: st.nextId++,
            x: 0.08 + Math.random() * 0.84,
            y: -22,
            vy: (125 + Math.random() * 70) * difficulty,
            radius: token.kind === "crown" ? 18 : 16,
            isObstacle: false,
            kind: token.kind,
            points: token.points,
            rotation: 0,
            vRot: (Math.random() - 0.5) * 1.2,
          });
        }
      }

      // Clear & draw backdrop
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      if (now < st.shakeUntil) {
        ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 4);
      }

      const basketW = Math.min(104, width * 0.24);
      const basketH = 20;
      const basketCenterX = st.basketX * width;
      const basketTopY = height - 38;

      // Update & draw falling items
      const kept: FallingItem[] = [];
      for (const item of st.items) {
        item.y += item.vy * dt;
        item.rotation += item.vRot * dt;
        const px = item.x * width;

        const hitX =
          Math.abs(px - basketCenterX) <= basketW * 0.55 + item.radius * 0.5;
        const hitY =
          item.y + item.radius >= basketTopY &&
          item.y - item.radius <= basketTopY + basketH;

        if (hitX && hitY) {
          if (item.isObstacle) {
            playroomAudio.play("obstacle");
            st.score = Math.max(0, st.score - CATCH_GAME_CONFIG.obstaclePenalty);
            st.remainingTime = Math.max(
              0,
              st.remainingTime - PENALTY_TIME_SECONDS
            );
            st.shakeUntil = now + 240;
            triggerHudEffect("minus", PENALTY_TIME_SECONDS);
            st.popups.push({
              x: px,
              y: basketTopY - 14,
              emoji: "💔",
              label: `-${PENALTY_TIME_SECONDS}s`,
              color: "#F0E8DE",
              alpha: 1,
              scale: 1.25,
              isPenalty: true,
              age: 0,
            });
          } else {
            playroomAudio.play("catch");
            st.score += item.points;
            st.caught += 1;
            st.remainingTime = Math.min(
              MAX_TIME_SECONDS,
              st.remainingTime + BONUS_TIME_SECONDS
            );
            triggerHudEffect("plus", BONUS_TIME_SECONDS);
            st.popups.push({
              x: px,
              y: basketTopY - 14,
              emoji: "❤️",
              label: `+${BONUS_TIME_SECONDS}s`,
              color: "#C9A878",
              alpha: 1,
              scale: 1.25,
              isPenalty: false,
              age: 0,
            });
          }
          setScore(st.score);
          setCaughtCount(st.caught);
          setTimeLeft(Math.ceil(st.remainingTime));

          if (st.remainingTime <= 0 && !st.ended) {
            st.ended = true;
            playroomAudio.play("wrong");
            setPhase("ended");
            onComplete(st.score);
            return;
          }
          continue;
        }

        if (item.y < height + 34) {
          drawToken(item, px, item.y);
          kept.push(item);
        }
      }
      st.items = kept;

      // Draw velvet champagne-gold basket
      const bLeft = basketCenterX - basketW / 2;
      ctx.fillStyle = "rgba(36, 19, 29, 0.92)";
      ctx.strokeStyle = "#C9A878";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bLeft, basketTopY, basketW, basketH, 10);
      ctx.fill();
      ctx.stroke();

      // Basket rim highlight
      ctx.beginPath();
      ctx.moveTo(bLeft + 10, basketTopY + 3);
      ctx.lineTo(bLeft + basketW - 10, basketTopY + 3);
      ctx.strokeStyle = "rgba(240, 232, 222, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Floating ❤️ +2s / 💔 -3s popups near catch/hit location
      const nextPopups: FloatingPopup[] = [];
      for (const pop of st.popups) {
        pop.age += dt;
        pop.y -= 42 * dt;
        pop.alpha -= 1.25 * dt;
        pop.scale = Math.max(1, pop.scale - 0.6 * dt);
        if (pop.alpha > 0) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, pop.alpha);
          const shakeX = pop.isPenalty
            ? Math.sin(pop.age * 45) * 3.5
            : 0;
          ctx.translate(pop.x + shakeX, pop.y);
          ctx.scale(pop.scale, pop.scale);

          ctx.font =
            "18px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
          ctx.textAlign = "right";
          ctx.textBaseline = "middle";
          ctx.fillText(pop.emoji, -2, 0);

          ctx.fillStyle = pop.color;
          ctx.font = "700 13px sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(pop.label, 3, 0);
          ctx.restore();

          nextPopups.push(pop);
        }
      }
      st.popups = nextPopups;

      ctx.restore();
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [phase, onComplete, triggerHudEffect]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== "playing") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const norm = (e.clientX - rect.left) / rect.width;
    stateRef.current.basketX = Math.max(0.09, Math.min(0.91, norm));
  };

  return (
    <div className="mx-auto max-w-3xl">
      {/* HUD */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C9A878]/20 bg-[#0E1A1E]/90 px-4 py-3 text-xs tracking-[0.2em] uppercase">
        <span className="text-[#F0E8DE]/80">
          Score: <strong className="text-[#C9A878]">{score}</strong>
        </span>
        <span className="text-[#F0E8DE]/80">
          Caught: <strong className="text-[#C9A878]">{caughtCount}</strong>
        </span>
        <div className="relative flex items-center gap-2">
          <span className="text-[#F0E8DE]/80">
            Time:{" "}
            <strong
              className={timeLeft <= 8 ? "text-[#A87880]" : "text-[#C9A878]"}
            >
              {timeLeft}s
            </strong>
          </span>
          <div className="relative flex h-6 w-14 items-center justify-start">
            <AnimatePresence mode="popLayout">
              {hudEffect && hudEffect.type === "plus" && (
                <motion.span
                  key={hudEffect.id}
                  initial={{ opacity: 0, y: 6, scale: 0.65 }}
                  animate={{ opacity: 1, y: -5, scale: 1.15 }}
                  exit={{ opacity: 0, y: -14, scale: 0.9 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold tracking-normal text-[#C9A878]"
                >
                  <span>❤️</span>
                  <span>+{hudEffect.delta}s</span>
                </motion.span>
              )}
              {hudEffect && hudEffect.type === "minus" && (
                <motion.span
                  key={hudEffect.id}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{
                    opacity: 1,
                    x: [0, -5, 5, -3, 3, 0],
                    rotate: [0, -10, 10, -5, 0],
                    scale: 1.12,
                  }}
                  exit={{ opacity: 0, y: 6, scale: 0.85 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold tracking-normal text-[#A87880]"
                >
                  <span>💔</span>
                  <span>-{hudEffect.delta}s</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Playfield */}
      <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-[#C9A878]/25 bg-gradient-to-b from-[#081114] via-[#0B171B] to-[#101E23] sm:h-[410px]">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          className="h-full w-full touch-none"
        />

        {phase === "ready" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#09090d]/80 px-6 text-center backdrop-blur-sm">
            <p className="text-[11px] tracking-[0.26em] uppercase text-[#C9A878]">
              {MAX_TIME_SECONDS} Seconds &middot; Golden Arcade
            </p>
            <h4 className="mt-2 font-editorial text-3xl text-[#F0E8DE]">
              Catch the Moments
            </h4>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#F0E8DE]/75 sm:text-sm">
              Slide or use arrow keys to catch ❤️ tokens (+points, +
              {BONUS_TIME_SECONDS}s) and dodge 💔 (-{CATCH_GAME_CONFIG.obstaclePenalty}{" "}
              pts, -{PENALTY_TIME_SECONDS}s).
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#C9A878]/50 bg-[#C9A878]/20 px-7 py-2.5 text-xs font-medium tracking-[0.2em] uppercase text-[#F0E8DE] transition hover:bg-[#C9A878]/30"
            >
              <Play className="h-3.5 w-3.5" />
              Start Game
            </button>
          </div>
        )}

        {phase === "ended" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-[#09090d]/88 px-6 text-center backdrop-blur-md"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#C9A878]/40 bg-[#C9A878]/15 text-[#C9A878]">
              <Sparkles className="h-5 w-5" />
            </div>
            <p className="text-[11px] tracking-[0.26em] uppercase text-[#C9A878]">
              Time&apos;s Up
            </p>
            <h4 className="mt-1 font-editorial text-3xl text-[#F0E8DE] sm:text-4xl">
              {score} Points
            </h4>
            <p className="mt-2 text-sm text-[#F0E8DE]/75">
              You caught <strong className="text-[#C9A878]">{caughtCount}</strong>{" "}
              golden moments.
              {bestScore !== null &&
                ` Session best: ${Math.max(bestScore, score)}.`}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 rounded-full border border-[#C9A878]/45 bg-[#C9A878]/18 px-5 py-2 text-xs tracking-[0.18em] uppercase text-[#F0E8DE] transition hover:bg-[#C9A878]/30"
              >
                <RotateCcw className="h-3.5 w-3.5" />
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

      {/* Touch-friendly mobile directional controls */}
      {phase === "playing" && (
        <div className="mt-3 flex items-center justify-center gap-4 sm:hidden">
          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.left = true;
            }}
            onPointerUp={() => {
              keysRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysRef.current.left = false;
            }}
            aria-label="Move basket left"
            className="flex h-11 w-24 items-center justify-center rounded-xl border border-[#C9A878]/30 bg-[#141019] text-[#C9A878] active:bg-[#C9A878]/20"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.right = true;
            }}
            onPointerUp={() => {
              keysRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysRef.current.right = false;
            }}
            aria-label="Move basket right"
            className="flex h-11 w-24 items-center justify-center rounded-xl border border-[#C9A878]/30 bg-[#141019] text-[#C9A878] active:bg-[#C9A878]/20"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
