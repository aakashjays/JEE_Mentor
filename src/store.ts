import { useCallback, useEffect, useState } from "react";
import type { AppState } from "./types";
import { todayISO } from "./types";

const KEY = "jee-mentor-2027-v1";

export const INITIAL_STATE: AppState = {
  xp: 0,
  completedTasks: {},
  chapterConfidence: {},
  formulaMastery: {},
  formulaStage: {},
  mocks: [],
  attempts: [],
  quizSessions: 0,
  minutesByDate: {},
  subjectMinutes: {},
  activities: [],
  doubts: [],
  customStart: null,
  focusSubject: "Physics",
  welcomeDone: false,
  studentName: "",
  targetGoal: "NIT CSE (SC Category)",
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return { ...INITIAL_STATE, ...parsed };
  } catch {
    return INITIAL_STATE;
  }
}

export function useAppState() {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full/blocked — app still works in-memory */
    }
  }, [state]);

  const update = useCallback((patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => {
    setState((s) => {
      const p = typeof patch === "function" ? patch(s) : patch;
      return { ...s, ...p };
    });
  }, []);

  const addXp = useCallback((n: number) => {
    setState((s) => ({ ...s, xp: s.xp + n }));
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setState((s) => {
      const done = !!s.completedTasks[taskId];
      return {
        ...s,
        completedTasks: { ...s.completedTasks, [taskId]: !done },
        xp: Math.max(0, s.xp + (done ? -20 : 20)),
      };
    });
  }, []);

  const addMinutes = useCallback((mins: number) => {
    setState((s) => {
      const t = todayISO();
      return { ...s, minutesByDate: { ...s.minutesByDate, [t]: (s.minutesByDate[t] ?? 0) + mins } };
    });
  }, []);

  const resetAll = useCallback(() => setState(INITIAL_STATE), []);

  return { state, setState, update, addXp, toggleTask, addMinutes, resetAll };
}
