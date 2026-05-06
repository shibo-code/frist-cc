import { useEffect, useMemo } from "react";
import {
  DURATIONS,
  modeLabel,
  type PomodoroMode,
  usePomodoro,
} from "./usePomodoro";

function formatTime(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const MODES: PomodoroMode[] = ["focus", "shortBreak", "longBreak"];

export function App() {
  const {
    mode,
    remainingSec,
    isRunning,
    focusStreak,
    start,
    pause,
    reset,
    selectMode,
    toggle,
  } = usePomodoro();

  const total = DURATIONS[mode];
  const progress = total > 0 ? 1 - remainingSec / total : 0;

  const phaseHint = useMemo(() => {
    if (mode === "focus") {
      const left = 4 - focusStreak;
      return left <= 0 ? "下一轮：长休息" : `第 ${focusStreak + 1} / 4 轮专注`;
    }
    return "休息结束继续专注";
  }, [mode, focusStreak]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.key !== " ") return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable))
        return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  return (
    <div className="shell" role="application" aria-label="液态番茄钟">
      <div className="ambient" aria-hidden />
      <div className="liquid-blob liquid-blob--a" aria-hidden />
      <div className="liquid-blob liquid-blob--b" aria-hidden />

      <main className="glass">
        <header className="top">
          <p className="eyebrow">Pomodoro</p>
          <h1 className="title">液态番茄钟</h1>
          <p className="subtitle">{phaseHint}</p>
        </header>

        <nav className="modes" aria-label="计时模式">
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              className={`mode-chip ${mode === m ? "mode-chip--active" : ""}`}
              onClick={() => selectMode(m)}
              disabled={isRunning}
              aria-pressed={mode === m}
            >
              {modeLabel(m)}
            </button>
          ))}
        </nav>

        <div className="timer-stage">
          <div className={`timer-ring timer-ring--${mode}`}>
            <svg className="ring-svg" viewBox="0 0 240 240" aria-hidden>
              <defs>
                <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" className="stop-a" />
                  <stop offset="55%" className="stop-b" />
                  <stop offset="100%" className="stop-c" />
                </linearGradient>
              </defs>
              <circle className="ring-track" cx="120" cy="120" r="108" />
              <circle
                className="ring-progress"
                cx="120"
                cy="120"
                r="108"
                style={{
                  strokeDashoffset: 678.58 * (1 - progress),
                }}
              />
            </svg>
            <div className="timer-core">
              <span className="time-display" aria-live="polite">
                {formatTime(remainingSec)}
              </span>
              <span className="mode-label">{modeLabel(mode)}</span>
            </div>
          </div>
        </div>

        <div className="controls">
          <button type="button" className="btn btn--ghost" onClick={reset}>
            重置
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => (isRunning ? pause() : start())}
            aria-pressed={isRunning}
          >
            {isRunning ? "暂停" : "开始"}
          </button>
        </div>

        <p className="hint">按空格键开始 / 暂停</p>
      </main>
    </div>
  );
}
