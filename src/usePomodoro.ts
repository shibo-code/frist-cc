import { useCallback, useEffect, useRef, useState } from "react";

export type PomodoroMode = "focus" | "shortBreak" | "longBreak";

export const DURATIONS: Record<PomodoroMode, number> = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

export function modeLabel(mode: PomodoroMode): string {
  switch (mode) {
    case "focus":
      return "专注";
    case "shortBreak":
      return "短休息";
    case "longBreak":
      return "长休息";
  }
}

export function usePomodoro() {
  const [mode, setMode] = useState<PomodoroMode>("focus");
  const [remainingSec, setRemainingSec] = useState(DURATIONS.focus);
  const [endAt, setEndAt] = useState<number | null>(null);
  /** Completed focus sessions since last long break (0–3 while in focus cycle). */
  const [focusStreak, setFocusStreak] = useState(0);

  const endAtRef = useRef<number | null>(null);
  endAtRef.current = endAt;

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const focusStreakRef = useRef(focusStreak);
  focusStreakRef.current = focusStreak;

  const remainingRef = useRef(remainingSec);
  remainingRef.current = remainingSec;

  const isRunning = endAt !== null;

  const syncFromEndAt = useCallback(() => {
    const end = endAtRef.current;
    if (end == null) return undefined;
    const next = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    setRemainingSec(next);
    return next;
  }, []);

  const advanceAfterComplete = useCallback(() => {
    setEndAt(null);
    endAtRef.current = null;

    const currentMode = modeRef.current;
    if (currentMode === "focus") {
      const completed = focusStreakRef.current + 1;
      if (completed >= 4) {
        setFocusStreak(0);
        setMode("longBreak");
        setRemainingSec(DURATIONS.longBreak);
      } else {
        setFocusStreak(completed);
        setMode("shortBreak");
        setRemainingSec(DURATIONS.shortBreak);
      }
      return;
    }

    setMode("focus");
    setRemainingSec(DURATIONS.focus);
  }, []);

  useEffect(() => {
    if (endAt == null) return;
    const tick = () => {
      const left = syncFromEndAt();
      if (left === 0) {
        advanceAfterComplete();
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [endAt, syncFromEndAt, advanceAfterComplete]);

  const start = useCallback(() => {
    if (endAtRef.current != null) return;
    let sec = remainingRef.current;
    if (sec <= 0) sec = DURATIONS[modeRef.current];
    if (sec !== remainingRef.current) setRemainingSec(sec);
    const next = Date.now() + sec * 1000;
    endAtRef.current = next;
    setEndAt(next);
  }, []);

  const pause = useCallback(() => {
    syncFromEndAt();
    setEndAt(null);
    endAtRef.current = null;
  }, [syncFromEndAt]);

  const reset = useCallback(() => {
    setEndAt(null);
    endAtRef.current = null;
    setRemainingSec(DURATIONS[modeRef.current]);
  }, []);

  const selectMode = useCallback((next: PomodoroMode) => {
    setEndAt(null);
    endAtRef.current = null;
    setMode(next);
    setRemainingSec(DURATIONS[next]);
  }, []);

  return {
    mode,
    remainingSec,
    isRunning,
    focusStreak,
    start,
    pause,
    reset,
    selectMode,
    toggle: useCallback(() => {
      if (endAtRef.current != null) pause();
      else start();
    }, [pause, start]),
  };
}
