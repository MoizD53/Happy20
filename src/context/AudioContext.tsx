"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type AudioStatus = "paused" | "loading" | "playing" | "error";

interface AudioContextValue {
  status: AudioStatus;
  isPlaying: boolean;
  volume: number;
  hasInteracted: boolean;
  errorMessage: string | null;
  play: () => Promise<void>;
  pause: () => void;
  toggle: () => Promise<void>;
  setVolume: (next: number) => void;
  pauseForMedia: () => void;
}

const AudioCtx = createContext<AudioContextValue | null>(null);

const AUDIO_SRC = "/audio/happy-birthday.mp3";
const FADE_DURATION_MS = 650;

export function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeFrameRef = useRef<number | null>(null);
  const targetVolumeRef = useRef<number>(0.6);

  const [status, setStatus] = useState<AudioStatus>("paused");
  const [volume, setVolumeState] = useState<number>(0.6);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const cancelFade = useCallback(() => {
    if (fadeFrameRef.current !== null) {
      cancelAnimationFrame(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }
  }, []);

  const fadeVolumeTo = useCallback(
    (to: number, durationMs: number, onComplete?: () => void) => {
      const audio = audioRef.current;
      if (!audio) {
        onComplete?.();
        return;
      }

      cancelFade();
      const from = audio.volume;
      const start = performance.now();

      const step = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));

        if (progress < 1) {
          fadeFrameRef.current = requestAnimationFrame(step);
        } else {
          fadeFrameRef.current = null;
          onComplete?.();
        }
      };

      fadeFrameRef.current = requestAnimationFrame(step);
    },
    [cancelFade]
  );

  // Mount persistent HTML5 Audio element once for the lifetime of the app
  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audioRef.current = audio;

    const handleWaiting = () => setStatus("loading");
    const handlePlaying = () => {
      setStatus("playing");
      setErrorMessage(null);
    };
    const handleError = () => {
      setStatus("error");
      setErrorMessage("Add /public/audio/happy-birthday.mp3 to enable soundtrack");
    };

    audio.addEventListener("waiting", handleWaiting);
    audio.addEventListener("playing", handlePlaying);
    audio.addEventListener("error", handleError);

    return () => {
      cancelFade();
      audio.removeEventListener("waiting", handleWaiting);
      audio.removeEventListener("playing", handlePlaying);
      audio.removeEventListener("error", handleError);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, [cancelFade]);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    setHasInteracted(true);
    setErrorMessage(null);
    setStatus("loading");

    try {
      audio.volume = 0;
      await audio.play();
      setStatus("playing");
      fadeVolumeTo(targetVolumeRef.current, FADE_DURATION_MS);
    } catch {
      setStatus("error");
      setErrorMessage("Soundtrack file unavailable");
    }
  }, [fadeVolumeTo]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    setHasInteracted(true);
    if (audio.paused) {
      setStatus("paused");
      return;
    }

    fadeVolumeTo(0, FADE_DURATION_MS, () => {
      audio.pause();
      setStatus("paused");
    });
  }, [fadeVolumeTo]);

  const toggle = useCallback(async () => {
    if (status === "playing" || status === "loading") {
      pause();
    } else {
      await play();
    }
  }, [status, pause, play]);

  const setVolume = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(1, next));
      targetVolumeRef.current = clamped;
      setVolumeState(clamped);
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        cancelFade();
        audio.volume = clamped;
      }
    },
    [cancelFade]
  );

  const pauseForMedia = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      fadeVolumeTo(0, 350, () => {
        audio.pause();
        setStatus("paused");
      });
    }
  }, [fadeVolumeTo]);

  return (
    <AudioCtx.Provider
      value={{
        status,
        isPlaying: status === "playing",
        volume,
        hasInteracted,
        errorMessage,
        play,
        pause,
        toggle,
        setVolume,
        pauseForMedia,
      }}
    >
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudioPlayer() {
  const ctx = useContext(AudioCtx);
  if (!ctx) {
    throw new Error("useAudioPlayer must be used within an AudioProvider");
  }
  return ctx;
}
