"use client";

import { FormEvent, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, HelpCircle, KeyRound, Lock, RotateCcw, Sparkles } from "lucide-react";
import { SECRET_CLUES, SECRET_FINAL_REVEAL } from "@/content/playroom";
import { playroomAudio } from "@/lib/playroomAudio";

interface UnlockSecretProps {
  alreadyUnlocked: boolean;
  onComplete: () => void;
  onBack: () => void;
}

export function UnlockSecret({
  alreadyUnlocked,
  onComplete,
  onBack,
}: UnlockSecretProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [solvedFeedback, setSolvedFeedback] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(alreadyUnlocked);

  const clue = SECRET_CLUES[stepIndex];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalized = answer.trim().toLowerCase();
    if (!normalized) {
      playroomAudio.play("wrong");
      setErrorMsg("Enter your answer to test the seal.");
      return;
    }

    const isMatch = clue.acceptedAnswers.some(
      (acc) => acc.toLowerCase() === normalized
    );

    if (!isMatch) {
      playroomAudio.play("wrong");
      setErrorMsg("Not quite that—peek at the hint if you'd like.");
      return;
    }

    setErrorMsg(null);
    setSolvedFeedback(clue.solvedMessage);

    if (stepIndex + 1 < SECRET_CLUES.length) {
      playroomAudio.play("unlock");
      window.setTimeout(() => {
        setStepIndex((prev) => prev + 1);
        setAnswer("");
        setShowHint(false);
        setSolvedFeedback(null);
      }, 950);
    } else {
      playroomAudio.play("win");
      window.setTimeout(() => {
        setRevealed(true);
        onComplete();
      }, 950);
    }
  };

  const handleReset = () => {
    playroomAudio.play("click");
    setStepIndex(0);
    setAnswer("");
    setShowHint(false);
    setErrorMsg(null);
    setSolvedFeedback(null);
    setRevealed(false);
  };

  if (revealed) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative mx-auto max-w-2xl overflow-hidden rounded-3xl border border-[#C9A878]/40 bg-gradient-to-b from-[#1A1422] via-[#100E16] to-[#09080D] p-7 text-center shadow-[0_0_60px_rgba(201,168,120,0.14)] sm:p-10"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#C9A878]/50 bg-[#C9A878]/15 text-[#C9A878]">
          <Sparkles className="h-6 w-6" />
        </div>
        <p className="text-[11px] tracking-[0.28em] uppercase text-[#C9A878]">
          {SECRET_FINAL_REVEAL.eyebrow}
        </p>
        <h3 className="mt-3 font-editorial text-3xl text-[#F0E8DE] sm:text-4xl">
          {SECRET_FINAL_REVEAL.heading}
        </h3>
        <p className="mx-auto mt-5 max-w-lg font-editorial text-lg leading-relaxed text-[#F0E8DE]/90 sm:text-xl">
          {SECRET_FINAL_REVEAL.message}
        </p>
        <p className="mt-6 font-handwritten text-2xl text-[#C9A878]">
          {SECRET_FINAL_REVEAL.signature}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-full border border-[#C9A878]/35 px-5 py-2 text-xs tracking-[0.18em] uppercase text-[#F0E8DE]/85 transition hover:border-[#C9A878] hover:text-[#C9A878]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Mystery
          </button>
          <button
            type="button"
            onClick={() => {
              playroomAudio.play("click");
              onBack();
            }}
            className="rounded-full border border-[#C9A878]/45 bg-[#C9A878]/15 px-6 py-2 text-xs tracking-[0.18em] uppercase text-[#F0E8DE] transition hover:bg-[#C9A878]/25"
          >
            Back to Playroom
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* Three Seals Progress */}
      <div className="mb-6 flex items-center justify-center gap-4">
        {SECRET_CLUES.map((c, idx) => {
          const isDone = idx < stepIndex || (idx === stepIndex && !!solvedFeedback);
          const isCurrent = idx === stepIndex;
          return (
            <div key={c.id} className="flex items-center gap-2">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs transition ${
                  isDone
                    ? "border-[#C9A878] bg-[#C9A878]/20 text-[#C9A878]"
                    : isCurrent
                      ? "border-[#C9A878]/60 bg-[#17111c] text-[#F0E8DE]"
                      : "border-[#F0E8DE]/15 bg-[#0c0a0f] text-[#85818A]"
                }`}
              >
                {isDone ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Lock className="h-3.5 w-3.5" />
                )}
              </div>
              {idx < SECRET_CLUES.length - 1 && (
                <div
                  className={`h-px w-8 sm:w-12 ${
                    idx < stepIndex ? "bg-[#C9A878]/60" : "bg-[#F0E8DE]/15"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={clue.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="rounded-2xl border border-[#C9A878]/22 bg-[#100E16]/90 p-6 sm:p-8"
        >
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#C9A878]">
            {clue.number} &middot; {clue.prompt}
          </p>
          <h3 className="mt-3 font-editorial text-2xl leading-relaxed text-[#F0E8DE] sm:text-3xl">
            {clue.riddle}
          </h3>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={answer}
                onChange={(e) => {
                  setAnswer(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={clue.placeholder}
                disabled={!!solvedFeedback}
                className="flex-1 rounded-xl border border-[#C9A878]/30 bg-[#09090D]/90 px-4 py-3 text-sm text-[#F0E8DE] placeholder:text-[#85818A] focus:border-[#C9A878] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!!solvedFeedback}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9A878]/50 bg-[#C9A878]/18 px-6 py-3 text-xs font-medium tracking-[0.2em] uppercase text-[#F0E8DE] transition hover:bg-[#C9A878]/30 disabled:opacity-60"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Unseal
              </button>
            </div>

            {errorMsg && (
              <p className="text-xs text-[#A87880]">{errorMsg}</p>
            )}
            {solvedFeedback && (
              <p className="text-sm text-[#C9A878]">{solvedFeedback}</p>
            )}
          </form>

          <div className="mt-5 border-t border-[#C9A878]/12 pt-4">
            {!showHint ? (
              <button
                type="button"
                onClick={() => {
                  playroomAudio.play("click");
                  setShowHint(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#85818A] transition hover:text-[#C9A878]"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Need a hint?
              </button>
            ) : (
              <p className="text-xs leading-relaxed text-[#C9A878]/90">
                Hint: {clue.hint}
              </p>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
