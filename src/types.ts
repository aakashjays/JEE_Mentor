export type Subject = "Physics" | "Chemistry" | "Maths";

export interface Question {
  id: string;
  subject: Subject;
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  type: "mcq" | "integer";
  text: string;
  options?: string[];
  answer: number; // mcq: index 0-3 ; integer: numeric value stored as number
  solution: string;
}

export interface Chapter {
  id: string;
  subject: Subject;
  name: string;
  weightage: 1 | 2 | 3; // 3 = highest yield in 31 days
  pyqFocus: string;
  ncert?: boolean;
}

export interface FormulaCard {
  id: string;
  subject: Subject;
  chapter: string;
  title: string;
  formula: string;
  tip: string;
}

export interface PlanDay {
  day: number;
  dateISO: string;
  phase: string;
  title: string;
  physics: string;
  chemistry: string;
  maths: string;
  pyqTarget: string;
  mock: string;
  revision: string;
  mentorNote: string;
}

export interface MockEntry {
  id: string;
  date: string; // yyyy-mm-dd
  label: string;
  phyCorrect: number; phyWrong: number;
  chemCorrect: number; chemWrong: number;
  mathCorrect: number; mathWrong: number;
}

export interface QuizAttempt {
  qid: string;
  subject: Subject;
  correct: boolean;
  at: string;
}

export type ActivityKind =
  | "task" | "quiz" | "lecture" | "formula" | "mock" | "timer" | "chapter" | "doubt";

export interface ActivityItem {
  id: string;
  at: string; // ISO timestamp
  kind: ActivityKind;
  label: string;
  subject?: Subject;
}

export interface DoubtItem {
  id: string;
  date: string; // yyyy-mm-dd
  subject: Subject;
  chapterId: string;
  chapterName: string;
  text: string;
  answer: string;
  status: "open" | "resolved";
}

export interface AppState {
  xp: number;
  completedTasks: Record<string, boolean>;
  chapterConfidence: Record<string, number>; // 0..3
  formulaMastery: Record<string, string>; // id -> last revised yyyy-mm-dd
  formulaStage: Record<string, number>; // 0..3 spaced repetition stage
  mocks: MockEntry[];
  attempts: QuizAttempt[];
  quizSessions: number;
  minutesByDate: Record<string, number>;
  subjectMinutes: Record<string, number>; // key: `${yyyy-mm-dd}|${Subject}`
  activities: ActivityItem[];
  doubts: DoubtItem[];
  customStart: string | null; // yyyy-mm-dd override for 31-day trial
  focusSubject: Subject;
  welcomeDone: boolean; // first-run welcome screen completed
  studentName: string; // what the robot calls the student
  targetGoal: string; // e.g. "NIT CSE (SC)", "IIT CSE via Advanced", "Improve my score band"
}

export const SUBJECT_COLORS: Record<Subject, { badge: string; bar: string; text: string; ring: string }> = {
  Physics: { badge: "bg-violet-100 text-violet-800", bar: "bg-violet-500", text: "text-violet-700", ring: "ring-violet-300" },
  Chemistry: { badge: "bg-emerald-100 text-emerald-800", bar: "bg-emerald-500", text: "text-emerald-700", ring: "ring-emerald-300" },
  Maths: { badge: "bg-amber-100 text-amber-900", bar: "bg-amber-500", text: "text-amber-700", ring: "ring-amber-300" },
};

export const EXAM_DATE_ISO = "2027-01-22T09:00:00+05:30";
export const DEFAULT_START_ISO = "2026-12-22";

export function todayISO(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDaysISO(iso: string, days: number): string {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + days);
  return todayISO(d);
}

export function prettyDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

export function currentPlanDay(state: AppState, now = new Date()): number {
  const start = state.customStart ?? DEFAULT_START_ISO;
  const startMs = new Date(start + "T00:00:00").getTime();
  const todayMs = new Date(todayISO(now) + "T00:00:00").getTime();
  const diff = Math.floor((todayMs - startMs) / 86400000) + 1;
  return Math.min(31, Math.max(1, diff));
}

export function mockScore(m: MockEntry): { phy: number; chem: number; math: number; total: number } {
  const phy = 4 * m.phyCorrect - m.phyWrong;
  const chem = 4 * m.chemCorrect - m.chemWrong;
  const math = 4 * m.mathCorrect - m.mathWrong;
  return { phy, chem, math, total: phy + chem + math };
}

/** Rough indicative score -> overall percentile mapping (normalised, recent-paper based). */
const SCORE_PERCENTILE: Array<[number, number]> = [
  [300, 100], [280, 99.99], [250, 99.9], [220, 99.65], [200, 99.4], [180, 99.1],
  [160, 98.7], [140, 98.1], [120, 97.4], [100, 96.4], [80, 94.8], [60, 92.0],
  [40, 88.0], [20, 82.0], [0, 65.0],
];
export function estimatePercentile(score: number): number {
  const s = Math.max(0, Math.min(300, score));
  for (let i = 0; i < SCORE_PERCENTILE.length - 1; i++) {
    const [s1, p1] = SCORE_PERCENTILE[i];
    const [s2, p2] = SCORE_PERCENTILE[i + 1];
    if (s <= s1 && s >= s2) {
      const t = (s1 - s) / (s1 - s2 || 1);
      return +(p1 + t * (p2 - p1)).toFixed(2);
    }
  }
  return 65;
}
