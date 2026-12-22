import { useCallback, useState } from "react";
import { useAppState } from "./store";
import { currentPlanDay, EXAM_DATE_ISO } from "./types";
import { PLAN } from "./data/plan";
import Dashboard, { type ViewKey } from "./views/Dashboard";
import Plan31 from "./views/Plan31";
import Quiz, { type QuizLaunch } from "./views/Quiz";
import Formulas from "./views/Formulas";
import Mocks from "./views/Mocks";
import Mentor from "./views/Mentor";
import Doubts from "./views/Doubts";
import Welcome from "./components/Welcome";
import type { RobotMood } from "./components/RobotMentor";
import type { RobotEmotion } from "./components/Robot3D";
import type { ActivityKind, Subject } from "./types";
import { getDayChapters } from "./data/lectures";

const NAV: Array<{ key: ViewKey; label: string; hint: string }> = [
  { key: "dashboard", label: "Dashboard", hint: "Robot + today" },
  { key: "plan", label: "31-Day Plan", hint: "Lectures + PYQs" },
  { key: "practice", label: "Practice Arena", hint: "Drills & mocks" },
  { key: "formulas", label: "Formula Vault", hint: "Spaced revision" },
  { key: "mocks", label: "Mocks & Target", hint: "NIT CSE (SC) analytics" },
  { key: "doubts", label: "Doubts", hint: "Ask robot mentor" },
  { key: "mentor", label: "Mentor Chat", hint: "Ask your coach" },
];

export default function App() {
  const { state, update, addXp, toggleTask, addMinutes, resetAll } = useAppState();
  const [view, setView] = useState<ViewKey>("dashboard");
  const [confirmReset, setConfirmReset] = useState(false);
  const [mood, setMoodState] = useState<RobotMood>({ emotion: "idle", text: "", nonce: 0 });
  const [quizLaunch, setQuizLaunch] = useState<QuizLaunch | null>(null);
  const [welcomeReopen, setWelcomeReopen] = useState(false);
  const showWelcome = welcomeReopen || !state.welcomeDone;

  const planDay = currentPlanDay(state);
  const daysLeft = Math.max(0, Math.ceil((new Date(EXAM_DATE_ISO).getTime() - Date.now()) / 86400000));

  const setMood = useCallback((emotion: RobotEmotion, text: string) => {
    setMoodState({ emotion, text, nonce: Date.now() });
  }, []);

  /** Auto-tracker: every meaningful action is logged here automatically. */
  const recordActivity = useCallback((kind: ActivityKind, label: string, subject?: Subject) => {
    update((s) => ({
      activities: [
        { id: `act-${Date.now()}-${Math.floor(Math.random() * 1e6)}`, at: new Date().toISOString(), kind, label, subject },
        ...s.activities,
      ].slice(0, 250),
    }));
  }, [update]);

  const handleToggleTask = useCallback((id: string) => {
    const completing = !state.completedTasks[id];
    toggleTask(id);
    if (completing) {
      recordActivity("task", "Completed a scheduled task");
      const day = PLAN[planDay - 1];
      const remaining = 6 - Object.values(state.completedTasks).filter(Boolean).length;
      setMood("happy", remaining >= 0
        ? `Task complete — excellent! I logged it in your Auto-Tracker. ${day ? `Next: ${day.mock}` : "Keep going, one block at a time."}`
        : "Task complete — excellent! I logged it in your Auto-Tracker.");
    }
  }, [state.completedTasks, toggleTask, recordActivity, setMood, planDay]);

  const launchPractice = useCallback((chapterIds: string[]) => {
    setQuizLaunch({ nonce: Date.now(), chapterIds });
    setMood("encourage", "PYQ mode loaded for your target chapters. Lecture first if the chapter is new, then attack — I am tracking every question.");
    setView("practice");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [setMood]);

  const launchTodayPYQs = useCallback(() => {
    launchPractice(getDayChapters(planDay).map((c) => c.id));
  }, [launchPractice, planDay]);

  const onSessionResult = useCallback((correct: number, total: number, wrong: number) => {
    const pct = total ? Math.round((correct / total) * 100) : 0;
    if (pct >= 70) setMood("happy", `Outstanding — ${correct} of ${total} correct (${pct}%)! I logged this session. This is NIT CSE pace.`);
    else if (pct >= 45) setMood("encourage", `Good effort: ${correct} of ${total} (${pct}%). Now open the solutions for your ${wrong} misses — that review is where marks are born.`);
    else setMood("think", `${correct} of ${total} — tough session. No panic: watch the chapter lecture, redo the wrong ones tomorrow morning, and ask me in Doubts.`);
  }, [setMood]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 md:px-6">
          <button onClick={() => setView("dashboard")} className="flex items-center gap-3 text-left">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-extrabold text-white shadow">R</div>
            <div>
              <div className="leading-tight text-lg font-extrabold tracking-tight text-slate-900">JEE Mentor <span className="text-indigo-600">2027</span></div>
              <div className="text-[11px] font-semibold text-slate-500">3D Robot Mentor · PCM → NIT CSE (SC) · Desktop App</div>
            </div>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden rounded-full bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-800 sm:inline-flex">
              {daysLeft > 0 ? `${daysLeft} days to 22 Jan 2027` : "Exam window started"}
            </span>
            <span className="rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-extrabold text-indigo-800">Day {planDay}/31</span>
            <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-extrabold text-violet-800">{state.xp} XP</span>
            <button onClick={() => setWelcomeReopen(true)}
              className="rounded-full bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-amber-950 shadow-sm transition hover:bg-amber-300">
              Welcome
            </button>
          </div>
        </div>
        {/* Nav */}
        <nav className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 pb-3 md:px-6" aria-label="Main">
          {NAV.map((n) => (
            <button key={n.key} onClick={() => { setView(n.key); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`shrink-0 rounded-xl px-4 py-2 text-left transition ${view === n.key ? "bg-indigo-600 text-white shadow" : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"}`}>
              <div className="text-sm font-bold leading-tight">{n.label}</div>
              <div className={`text-[10px] leading-tight ${view === n.key ? "text-indigo-200" : "text-slate-400"}`}>{n.hint}</div>
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 md:px-6">
        {view === "dashboard" && (
          <Dashboard state={state} toggleTask={handleToggleTask} addMinutes={addMinutes} addXp={addXp} update={update}
            recordActivity={recordActivity} mood={mood} onTodayPYQs={launchTodayPYQs} go={setView} />
        )}
        {view === "plan" && (
          <Plan31 state={state} toggleTask={handleToggleTask} update={update}
            recordActivity={recordActivity} launchPractice={launchPractice} currentDay={planDay} />
        )}
        {view === "practice" && (
          <Quiz state={state} update={update} addXp={addXp} launch={quizLaunch} go={setView} onSessionResult={onSessionResult} />
        )}
        {view === "formulas" && <Formulas state={state} update={update} addXp={addXp} recordActivity={recordActivity} />}
        {view === "mocks" && <Mocks state={state} update={update} addXp={addXp} recordActivity={recordActivity} />}
        {view === "doubts" && (
          <Doubts state={state} update={update} recordActivity={recordActivity} setMood={setMood} addXp={addXp} />
        )}
        {view === "mentor" && <Mentor state={state} />}
      </main>

      {showWelcome && (
        <Welcome
          state={state}
          onFinish={(name, goal) => {
            update({ welcomeDone: true, studentName: name, targetGoal: goal });
            setWelcomeReopen(false);
            setMood("happy", `Welcome aboard${name ? `, ${name}` : ""}! Goal locked: ${goal}. I will remind you every morning. Let's start Day ${planDay} together.`);
            recordActivity("task", `Completed welcome — goal set: ${goal}`);
          }}
          onCloseOnly={() => { update({ welcomeDone: true }); setWelcomeReopen(false); }}
        />
      )}

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 md:px-6">
          <div className="max-w-3xl leading-relaxed">
            <span className="font-bold text-slate-700">JEE Mentor 2027</span> — 3D robot-mentored 31-day sprint (22 Dec 2026–21 Jan 2027,
            exam from 22 Jan 2027). Also available as a downloadable Windows desktop app (see README: `npm run dist:win`).
            Not affiliated with NTA, JoSAA or CSAB. Estimates are indicative — verify on official portals.
            All progress is stored only on this device.
          </div>
          <button
            onClick={() => {
              if (confirmReset) { resetAll(); setConfirmReset(false); setView("dashboard"); }
              else setConfirmReset(true);
            }}
            className={`shrink-0 rounded-lg px-3 py-1.5 font-bold ${confirmReset ? "bg-red-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-700"}`}>
            {confirmReset ? "Tap again to erase all progress" : "Reset my data"}
          </button>
        </div>
      </footer>
    </div>
  );
}
