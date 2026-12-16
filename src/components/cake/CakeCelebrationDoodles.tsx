"use client";

import { motion } from "framer-motion";

interface CakeCelebrationDoodlesProps {
  allCandlesOut: boolean;
  isCut: boolean;
}

const CONFETTI_SPECS = [
  { id: 1, x: "14%", y: "26%", color: "#E7CCA2", delay: 0.1, shape: "circle" },
  { id: 2, x: "22%", y: "66%", color: "#DF9E99", delay: 0.35, shape: "rect" },
  { id: 3, x: "78%", y: "24%", color: "#F0E8DE", delay: 0.2, shape: "rect" },
  { id: 4, x: "84%", y: "64%", color: "#C9A878", delay: 0.45, shape: "circle" },
  { id: 5, x: "18%", y: "44%", color: "#C9A878", delay: 0.6, shape: "spark" },
  { id: 6, x: "82%", y: "42%", color: "#E7CCA2", delay: 0.3, shape: "spark" },
];

export function CakeCelebrationDoodles({
  allCandlesOut,
  isCut,
}: CakeCelebrationDoodlesProps) {
  const reactionAnimate = isCut
    ? {
        y: [0, -14, 0, -10, 0],
        rotate: [0, -5, 5, -3, 0],
        scale: [1, 1.07, 1, 1.05, 1],
      }
    : allCandlesOut
      ? {
          y: [0, -8, 0],
          rotate: [0, -3, 3, 0],
        }
      : {
          y: [0, -6, 0],
          rotate: [0, 1.5, 0, -1.5, 0],
        };

  const reactionTransition = isCut
    ? { duration: 1.4, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" as const }
    : allCandlesOut
      ? { duration: 1.6, repeat: Infinity, repeatDelay: 1.8, ease: "easeInOut" as const }
      : { duration: 3.6, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden select-none"
    >
      {/* Tiny Floating Confetti & Sparkles */}
      {CONFETTI_SPECS.map((c) => (
        <motion.div
          key={c.id}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{
            opacity: isCut ? [0.4, 0.95, 0.4] : [0.25, 0.65, 0.25],
            y: isCut ? [0, -18, 0] : [0, -10, 0],
            rotate: [0, 25, -15, 0],
          }}
          transition={{
            duration: isCut ? 2.4 : 4,
            delay: c.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ left: c.x, top: c.y }}
          className="absolute hidden sm:block"
        >
          {c.shape === "spark" ? (
            <span className="text-xs text-[#E7CCA2]/80">✦</span>
          ) : c.shape === "circle" ? (
            <span
              className="block h-2 w-2 rounded-full"
              style={{ backgroundColor: c.color }}
            />
          ) : (
            <span
              className="block h-2.5 w-1.5 rounded-[1px]"
              style={{ backgroundColor: c.color }}
            />
          )}
        </motion.div>
      ))}

      {/* 1. Upper-Left: Little Seal with Birthday Hat & Party Horn */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.85 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        className="absolute top-[22%] left-3 sm:top-[25%] sm:left-[6%] md:left-[9%]"
      >
        <motion.div
          animate={reactionAnimate}
          transition={{ ...reactionTransition, delay: 0 }}
          className="h-16 w-16 drop-shadow-[0_8px_18px_rgba(0,0,0,0.4)] sm:h-24 sm:w-24"
        >
          <svg viewBox="0 0 120 120" fill="none" className="h-full w-full">
            {/* Soft rounded seal body */}
            <path
              d="M20 96 C20 72, 34 42, 62 42 C86 42, 98 66, 102 92 C104 99, 96 102, 86 100 C74 102, 42 102, 24 100 C18 99, 18 97, 20 96 Z"
              fill="#F0E8DE"
              stroke="#5C493E"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Creamy belly */}
            <ellipse cx="62" cy="84" rx="24" ry="14" fill="#FAF6F0" />
            {/* Party Hat */}
            <path
              d="M72 44 L86 20 L92 48 Z"
              fill="#DF9E99"
              stroke="#5C493E"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M77 35 L88 37" stroke="#F0E8DE" strokeWidth="2.2" />
            <circle
              cx="86"
              cy="19"
              r="4.5"
              fill="#E7CCA2"
              stroke="#5C493E"
              strokeWidth="2.4"
            />
            {/* Cheek blush */}
            <ellipse cx="78" cy="68" rx="7" ry="4.5" fill="#E7CCA2" opacity="0.7" />
            {/* Blinking eyes */}
            <motion.ellipse
              cx="56"
              cy="59"
              rx="2.3"
              ry="2.5"
              fill="#5C493E"
              animate={{ scaleY: [1, 1, 0.12, 1] }}
              transition={{ duration: 3.8, repeat: Infinity, repeatDelay: 1.5 }}
            />
            <motion.ellipse
              cx="75"
              cy="61"
              rx="2.3"
              ry="2.5"
              fill="#5C493E"
              animate={{ scaleY: [1, 1, 0.12, 1] }}
              transition={{ duration: 3.8, repeat: Infinity, repeatDelay: 1.5 }}
            />
            {/* Cute nose/mouth */}
            <ellipse
              cx="65"
              cy="65"
              rx="3.5"
              ry="2.4"
              fill="#E7CCA2"
              stroke="#5C493E"
              strokeWidth="2"
            />
            {/* Party horn & flipper */}
            <motion.g
              animate={{ rotate: isCut ? [-8, 12, -8] : [-3, 5, -3] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              style={{ originX: "46px", originY: "76px" }}
            >
              <path
                d="M48 74 C40 70, 34 74, 38 80"
                stroke="#5C493E"
                strokeWidth="3"
                strokeLinecap="round"
                fill="#F0E8DE"
              />
              <path
                d="M36 72 L20 56 L30 50 Z"
                fill="#DF9E99"
                stroke="#5C493E"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path d="M25 60 L32 54" stroke="#F0E8DE" strokeWidth="2" />
            </motion.g>
          </svg>
        </motion.div>
      </motion.div>

      {/* 2. Lower-Left: Tiny Bear Holding a Heart */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.85 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.38, ease: "easeOut" }}
        className="absolute bottom-[18%] left-3 sm:bottom-[20%] sm:left-[7%] md:left-[11%]"
      >
        <motion.div
          animate={reactionAnimate}
          transition={{ ...reactionTransition, delay: 0.4 }}
          className="h-16 w-16 drop-shadow-[0_8px_18px_rgba(0,0,0,0.4)] sm:h-24 sm:w-24"
        >
          <svg viewBox="0 0 120 120" fill="none" className="h-full w-full">
            {/* Ears */}
            <circle
              cx="38"
              cy="38"
              r="11"
              fill="#E7CCA2"
              stroke="#5C493E"
              strokeWidth="3"
            />
            <circle
              cx="82"
              cy="38"
              r="11"
              fill="#E7CCA2"
              stroke="#5C493E"
              strokeWidth="3"
            />
            <circle cx="38" cy="38" r="5" fill="#DF9E99" opacity="0.65" />
            <circle cx="82" cy="38" r="5" fill="#DF9E99" opacity="0.65" />
            {/* Chubby Bear Body & Head */}
            <path
              d="M30 92 C28 66, 36 34, 60 34 C84 34, 92 66, 90 92 C90 100, 30 100, 30 92 Z"
              fill="#F0E8DE"
              stroke="#5C493E"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Muzzle */}
            <ellipse cx="60" cy="60" rx="11" ry="8" fill="#FAF6F0" />
            <ellipse cx="60" cy="57" rx="3" ry="2.2" fill="#5C493E" />
            <path
              d="M56 62 Q60 66 64 62"
              stroke="#5C493E"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Cheeks */}
            <ellipse cx="44" cy="59" rx="5" ry="3.2" fill="#DF9E99" opacity="0.65" />
            <ellipse cx="76" cy="59" rx="5" ry="3.2" fill="#DF9E99" opacity="0.65" />
            {/* Blinking eyes */}
            <motion.circle
              cx="49"
              cy="52"
              r="2.4"
              fill="#5C493E"
              animate={{ scaleY: [1, 1, 0.12, 1] }}
              transition={{ duration: 4.2, repeat: Infinity, repeatDelay: 2 }}
            />
            <motion.circle
              cx="71"
              cy="52"
              r="2.4"
              fill="#5C493E"
              animate={{ scaleY: [1, 1, 0.12, 1] }}
              transition={{ duration: 4.2, repeat: Infinity, repeatDelay: 2 }}
            />
            {/* Heart held in paws */}
            <motion.path
              animate={{ scale: isCut ? [1, 1.16, 1] : [1, 1.07, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              style={{ originX: "60px", originY: "80px" }}
              d="M60 90 C60 90, 44 80, 46 72 C48 66, 56 67, 60 73 C64 67, 72 66, 74 72 C76 80, 60 90, 60 90 Z"
              fill="#DF9E99"
              stroke="#5C493E"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      </motion.div>

      {/* 3. Upper-Right: Cute Bunny with Party Hat Waving */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.85 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.55, ease: "easeOut" }}
        className="absolute top-[22%] right-3 sm:top-[24%] sm:right-[6%] md:right-[9%]"
      >
        <motion.div
          animate={reactionAnimate}
          transition={{ ...reactionTransition, delay: 0.2 }}
          className="h-16 w-16 drop-shadow-[0_8px_18px_rgba(0,0,0,0.4)] sm:h-24 sm:w-24"
        >
          <svg viewBox="0 0 120 120" fill="none" className="h-full w-full">
            {/* Bunny Ears */}
            <ellipse
              cx="47"
              cy="28"
              rx="7.5"
              ry="18"
              transform="rotate(-10 47 28)"
              fill="#F0E8DE"
              stroke="#5C493E"
              strokeWidth="3"
            />
            <ellipse
              cx="73"
              cy="28"
              rx="7.5"
              ry="18"
              transform="rotate(10 73 28)"
              fill="#F0E8DE"
              stroke="#5C493E"
              strokeWidth="3"
            />
            <ellipse
              cx="47"
              cy="29"
              rx="3.2"
              ry="10"
              transform="rotate(-10 47 29)"
              fill="#DF9E99"
              opacity="0.6"
            />
            <ellipse
              cx="73"
              cy="29"
              rx="3.2"
              ry="10"
              transform="rotate(10 73 29)"
              fill="#DF9E99"
              opacity="0.6"
            />
            {/* Tiny Champagne Hat between ears */}
            <path
              d="M52 40 L60 22 L68 40 Z"
              fill="#E7CCA2"
              stroke="#5C493E"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle
              cx="60"
              cy="20"
              r="3.8"
              fill="#DF9E99"
              stroke="#5C493E"
              strokeWidth="2"
            />
            {/* Bunny Body */}
            <path
              d="M32 94 C30 68, 38 40, 60 40 C82 40, 90 68, 88 94 C88 100, 32 100, 32 94 Z"
              fill="#F0E8DE"
              stroke="#5C493E"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Waving Paw */}
            <motion.path
              animate={{ rotate: [0, 18, -8, 16, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              style={{ originX: "34px", originY: "76px" }}
              d="M34 76 C22 70, 20 60, 28 58 C34 57, 36 66, 36 72"
              fill="#F0E8DE"
              stroke="#5C493E"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Face */}
            <ellipse cx="47" cy="64" rx="5" ry="3.2" fill="#DF9E99" opacity="0.65" />
            <ellipse cx="73" cy="64" rx="5" ry="3.2" fill="#DF9E99" opacity="0.65" />
            <motion.circle
              cx="50"
              cy="56"
              r="2.3"
              fill="#5C493E"
              animate={{ scaleY: [1, 1, 0.12, 1] }}
              transition={{ duration: 3.5, repeat: Infinity, repeatDelay: 1.8 }}
            />
            <motion.circle
              cx="70"
              cy="56"
              r="2.3"
              fill="#5C493E"
              animate={{ scaleY: [1, 1, 0.12, 1] }}
              transition={{ duration: 3.5, repeat: Infinity, repeatDelay: 1.8 }}
            />
            <path
              d="M57 62 Q60 65 63 62"
              stroke="#5C493E"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      </motion.div>

      {/* 4. Lower-Right: Cute Little Puff Holding a Wrapped Gift */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.85 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.72, ease: "easeOut" }}
        className="absolute right-3 bottom-[18%] sm:right-[7%] sm:bottom-[20%] md:right-[11%]"
      >
        <motion.div
          animate={reactionAnimate}
          transition={{ ...reactionTransition, delay: 0.6 }}
          className="h-16 w-16 drop-shadow-[0_8px_18px_rgba(0,0,0,0.4)] sm:h-24 sm:w-24"
        >
          <svg viewBox="0 0 120 120" fill="none" className="h-full w-full">
            {/* Soft Puff Body */}
            <path
              d="M28 94 C26 68, 36 42, 60 42 C84 42, 94 68, 92 94 C92 100, 28 100, 28 94 Z"
              fill="#F0E8DE"
              stroke="#5C493E"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Little tuft on head */}
            <path
              d="M56 42 Q60 32 65 42"
              stroke="#5C493E"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="#E7CCA2"
            />
            {/* Blush & Blinking Eyes */}
            <ellipse cx="45" cy="63" rx="5" ry="3.2" fill="#E7CCA2" opacity="0.75" />
            <ellipse cx="75" cy="63" rx="5" ry="3.2" fill="#E7CCA2" opacity="0.75" />
            <motion.circle
              cx="49"
              cy="56"
              r="2.3"
              fill="#5C493E"
              animate={{ scaleY: [1, 1, 0.12, 1] }}
              transition={{ duration: 4, repeat: Infinity, repeatDelay: 1.2 }}
            />
            <motion.circle
              cx="71"
              cy="56"
              r="2.3"
              fill="#5C493E"
              animate={{ scaleY: [1, 1, 0.12, 1] }}
              transition={{ duration: 4, repeat: Infinity, repeatDelay: 1.2 }}
            />
            <path
              d="M57 61 Q60 64 63 61"
              stroke="#5C493E"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Tiny Wrapped Gift Box */}
            <rect
              x="46"
              y="72"
              width="28"
              height="22"
              rx="4"
              fill="#E7CCA2"
              stroke="#5C493E"
              strokeWidth="2.6"
            />
            <path d="M60 72 V94" stroke="#DF9E99" strokeWidth="3.2" />
            <path d="M46 82 H74" stroke="#DF9E99" strokeWidth="3.2" />
            <path
              d="M60 72 C55 66, 51 70, 56 72 C61 74, 65 66, 60 72 Z"
              fill="#DF9E99"
              stroke="#5C493E"
              strokeWidth="1.8"
            />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}
