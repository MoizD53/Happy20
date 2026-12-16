"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { QUIZ_QUESTIONS, QUIZ_TIERS, QuizQuestion } from "@/content/playroom";
import { playroomAudio } from "@/lib/playroomAudio";

interface KnowUsQuizProps {
  bestScore: number | null;
  onComplete: (score: number, total: number) => void;
  onBack: () => void;
}

function buildRandomizedQuestions(): QuizQuestion[] {
  return QUIZ_QUESTIONS.map((q) => {
    const tagged = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.correctIndex,
    }));
    for (let i = tagged.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
    }
    return {
      ...q,
      options: tagged.map((t) => t.text),
      correctIndex: tagged.findIndex((t) => t.isCorrect),
    };
  });
}

export function KnowUsQuiz({ bestScore, onComplete, onBack }: KnowUsQuizProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    buildRandomizedQuestions()
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const total = questions.length;
  const current = questions[currentIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect = selectedOption === current.correctIndex;

  const handleSelect = (idx: number) => {
    if (hasAnswered) return;
    setSelectedOption(idx);

    if (idx === current.correctIndex) {
      playroomAudio.play("correct");
      setScore((prev) => prev + 1);
      setStreak((prev) => prev + 1);
    } else {
      playroomAudio.play("wrong");
      setStreak(0);
    }
  };

  const handleNext = () => {
    playroomAudio.play("click");
    if (currentIndex + 1 < total) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      playroomAudio.play("win");
      setFinished(true);
      onComplete(score, total);
    }
  };

  const handleReplay = () => {
    playroomAudio.play("click");
    setQuestions(buildRandomizedQuestions());
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setStreak(0);
    setFinished(false);
  };

  if (finished) {
    const tier =
      QUIZ_TIERS.find((t) => score >= t.minScore) ??
      QUIZ_TIERS[QUIZ_TIERS.length - 1];
    const displayBest = bestScore !== null ? Math.max(bestScore, score) : score;

    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-2xl rounded-2xl border border-[#C9A878]/25 bg-[#0D191D]/92 p-7 text-center sm:p-10"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#C9A878]/35 bg-[#C9A878]/10 text-[#C9A878]">
          <Sparkles className="h-6 w-6" />
        </div>
        <p className="text-[11px] tracking-[0.26em] uppercase text-[#C9A878]">
          Final Score &middot; {score} / {total}
        </p>
        <h3 className="mt-2 font-editorial text-3xl text-[#F0E8DE] sm:text-4xl">
          {tier.title}
        </h3>
        <p className="font-body mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#F0E8DE]/80">
          {tier.message}
        </p>

        <p className="mt-4 text-xs tracking-[0.18em] uppercase text-[#85818A]">
          Best Score: {displayBest} / {total}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-2 rounded-full border border-[#C9A878]/40 bg-[#C9A878]/15 px-6 py-2.5 text-xs font-medium tracking-[0.18em] uppercase text-[#F0E8DE] transition hover:bg-[#C9A878]/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={() => {
              playroomAudio.play("click");
              onBack();
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#F0E8DE]/15 px-6 py-2.5 text-xs tracking-[0.18em] uppercase text-[#F0E8DE]/80 transition hover:border-[#C9A878]/35 hover:text-[#F0E8DE]"
          >
            Back to Playroom
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* Progress & Score Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-[11px] tracking-[0.24em] uppercase text-[#C9A878]">
            Question {currentIndex + 1} / {total}
          </span>
          {streak >= 2 && (
            <span className="rounded-full border border-[#C9A878]/35 bg-[#C9A878]/10 px-2.5 py-0.5 text-[10px] tracking-[0.18em] uppercase text-[#C9A878]">
              {streak} Streak
            </span>
          )}
        </div>
        <span className="text-xs tracking-[0.2em] uppercase text-[#F0E8DE]/75">
          Score: <strong className="text-[#C9A878]">{score}</strong>
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-6 h-1 w-full overflow-hidden rounded-full bg-[#F0E8DE]/10">
        <motion.div
          className="h-full bg-gradient-to-r from-[#C9A878] to-[#e6cba0]"
          initial={false}
          animate={{ width: `${((currentIndex + (hasAnswered ? 1 : 0)) / total) * 100}%` }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.28 }}
          className="rounded-2xl border border-[#C9A878]/20 bg-[#0D191D]/90 p-6 sm:p-8"
        >
          <h3 className="font-editorial text-2xl leading-snug text-[#F0E8DE] sm:text-3xl">
            {current.question}
          </h3>

          <div className="mt-6 grid gap-3">
            {current.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isRightOption = idx === current.correctIndex;

              let styleClass =
                "border-[#C9A878]/18 bg-[#14252B]/80 text-[#F0ECE4]/90 hover:border-[#C9A878]/45 hover:bg-[#193038]";
              if (hasAnswered) {
                if (isRightOption) {
                  styleClass =
                    "border-[#C9A878] bg-[#C9A878]/18 text-[#F0E8DE] shadow-[0_0_20px_rgba(201,168,120,0.18)]";
                } else if (isSelected) {
                  styleClass =
                    "border-[#A87880] bg-[#A87880]/18 text-[#F0E8DE]/85";
                } else {
                  styleClass =
                    "border-[#F0E8DE]/8 bg-[#0c0a0f]/60 text-[#85818A]";
                }
              }

              return (
                <motion.button
                  key={option}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelect(idx)}
                  animate={
                    hasAnswered && isSelected && !isRightOption
                      ? { x: [0, -6, 6, -4, 4, 0] }
                      : { x: 0 }
                  }
                  transition={{ duration: 0.35 }}
                  className={`font-body flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-left text-sm transition sm:px-5 sm:text-base ${styleClass}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C9A878]/30 text-[11px] text-[#C9A878]">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{option}</span>
                  </span>
                  {hasAnswered && isRightOption && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C9A878]" />
                  )}
                  {hasAnswered && isSelected && !isRightOption && (
                    <XCircle className="h-4 w-4 shrink-0 text-[#A87880]" />
                  )}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence>
            {hasAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-[#C9A878]/15 pt-5 sm:flex-row sm:items-center"
              >
                <p className="font-body text-sm leading-relaxed text-[#F0E8DE]/85">
                  <span className="mr-2 font-medium text-[#C9A878]">
                    {isCorrect ? "Spot on:" : "Close:"}
                  </span>
                  {isCorrect ? current.rightNote : current.wrongNote}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#C9A878]/45 bg-[#C9A878]/18 px-5 py-2 text-xs font-medium tracking-[0.18em] uppercase text-[#F0E8DE] transition hover:bg-[#C9A878]/30"
                >
                  {currentIndex + 1 < total ? "Next" : "See Result"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
