"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

export interface GoldenParticlesHandle {
  burst: (originXRatio?: number, originYRatio?: number) => void;
}

interface GoldenParticlesProps {
  className?: string;
  density?: "low" | "medium" | "high";
  interactive?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  isBurst?: boolean;
  life?: number;
  maxLife?: number;
}

const DENSITY_MAP = {
  low: 28,
  medium: 48,
  high: 75,
};

export const GoldenParticles = forwardRef<
  GoldenParticlesHandle,
  GoldenParticlesProps
>(function GoldenParticles(
  { className = "", density = "medium", interactive = false },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const isVisibleRef = useRef(true);

  useImperativeHandle(ref, () => ({
    burst(originXRatio = 0.5, originYRatio = 0.5) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const width = canvas.width / (window.devicePixelRatio || 1);
      const height = canvas.height / (window.devicePixelRatio || 1);
      const originX = width * originXRatio;
      const originY = height * originYRatio;
      const burstCount = window.innerWidth < 768 ? 45 : 90;

      for (let i = 0; i < burstCount; i++) {
        const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.35;
        const speed = 1.6 + Math.random() * 5.4;
        particlesRef.current.push({
          x: originX + (Math.random() - 0.5) * 28,
          y: originY + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.1,
          size: 1.2 + Math.random() * 2.8,
          alpha: 0.95,
          baseAlpha: 0.95,
          twinkleSpeed: 0.05 + Math.random() * 0.08,
          twinklePhase: Math.random() * Math.PI * 2,
          isBurst: true,
          life: 0,
          maxLife: 75 + Math.random() * 55,
        });
      }
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;

    const initParticles = () => {
      const isMobile = window.innerWidth < 768;
      const baseCount = DENSITY_MAP[density];
      const count = isMobile ? Math.round(baseCount * 0.5) : baseCount;
      const list: Particle[] = [];

      for (let i = 0; i < count; i++) {
        const baseAlpha = 0.14 + Math.random() * 0.52;
        list.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -0.12 - Math.random() * 0.28,
          size: 0.8 + Math.random() * 2.1,
          alpha: baseAlpha,
          baseAlpha,
          twinkleSpeed: 0.01 + Math.random() * 0.025,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
      particlesRef.current = list;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    resize();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const handleVisibility = () => {
      if (document.hidden) {
        isVisibleRef.current = false;
      } else {
        isVisibleRef.current = true;
      }
    };

    const handlePointerMove = (e: MouseEvent) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);
    if (interactive) {
      window.addEventListener("mousemove", handlePointerMove, { passive: true });
      window.addEventListener("mouseleave", handlePointerLeave);
    }

    const render = () => {
      animationFrameId = window.requestAnimationFrame(render);
      if (!isVisibleRef.current) return;

      ctx.clearRect(0, 0, width, height);
      const nextParticles: Particle[] = [];

      for (const p of particlesRef.current) {
        p.twinklePhase += p.twinkleSpeed;

        if (p.isBurst) {
          p.life = (p.life ?? 0) + 1;
          const progress = p.life / (p.maxLife ?? 90);
          if (progress >= 1) continue;

          p.vx *= 0.965;
          p.vy = p.vy * 0.965 + 0.025;
          p.x += p.vx;
          p.y += p.vy;
          p.alpha = p.baseAlpha * (1 - progress);
        } else {
          p.x += p.vx;
          p.y += p.vy;

          if (interactive && pointerRef.current.active) {
            const dx = p.x - pointerRef.current.x;
            const dy = p.y - pointerRef.current.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0 && dist < 110) {
              const force = (110 - dist) / 110;
              p.x += (dx / dist) * force * 0.65;
              p.y += (dy / dist) * force * 0.65;
            }
          }

          if (p.y < -10) p.y = height + 10;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;

          p.alpha =
            p.baseAlpha * (0.55 + 0.45 * Math.sin(p.twinklePhase));
        }

        const gradient = ctx.createRadialGradient(
          p.x,
          p.y,
          0,
          p.x,
          p.y,
          p.size * 2.6
        );
        gradient.addColorStop(0, `rgba(243, 226, 195, ${p.alpha})`);
        gradient.addColorStop(0.45, `rgba(201, 168, 120, ${p.alpha * 0.65})`);
        gradient.addColorStop(1, "rgba(201, 168, 120, 0)");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.6, 0, Math.PI * 2);
        ctx.fill();

        nextParticles.push(p);
      }

      particlesRef.current = nextParticles;
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (interactive) {
        window.removeEventListener("mousemove", handlePointerMove);
        window.removeEventListener("mouseleave", handlePointerLeave);
      }
    };
  }, [density, interactive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
});
