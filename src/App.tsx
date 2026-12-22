import { useState } from "react";
import { useAppState } from "./store";
import { currentPlanDay, EXAM_DATE_ISO } from "./types";
import Dashboard, { type ViewKey } from "./views/Dashboard";
import Plan31 from "./views/Plan31";
import Quiz from "./views/Quiz";
import Formulas from "./views/Formulas";
import Mocks from "./views/Mocks";
import Mentor from "./views/Mentor";

const NAV: Array<{ key: ViewKey; label: string; hint: string }> = [
  { key: "dashboard", label: "Dashboard", hint: "Countdown & today" },
  { key: "plan", label: "31-Day Plan", hint: "Day-by-day sprint" },
  { key: "practice", label: "Practice Arena", hint: "Drills & mocks" },
  { key: "formulas", label: "Formula Vault", hint: "Spaced revision" },
  { key: "mocks", label: "Mocks & Target", hint: "NIT CSE (SC) analytics" },
  { key: "mentor", label: "Mentor Chat", hint: "Ask your coach" },
];

export default function App() {
  const { state, update, addXp, toggleTask, addMinutes, resetAll } = useAppState();
  const [view, setView] = useState<ViewKey>("dashboard");
  const [confirmReset, setConfirmReset] = useState(false);
  const planDay = currentPlanDay(state);

  const daysLeft = Math.max(0, Math.ceil((new Date(EXAM_DATE_ISO).getTime() - Date.now()) / 86400000));

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 md:px-6">
          <button onClick={() => setView("dashboard")} className="flex items-center gap-3 text-left">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-extrabold text-white shadow">J</div>
            <div>
              <div className="leading-tight text-lg font-extrabold tracking-tight text-slate-900">JEE Mentor <span className="text-indigo-600">2027</span></div>
              <div className="text-[11px] font-semibold text-slate-500">31-Day Digital Mentor · PCM → NIT CSE (SC)</div>
            </div>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden rounded-full bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-800 sm:inline-flex">
              {daysLeft > 0 ? `${daysLeft} days to 22 Jan 2027` : "Exam window started"}
            </span>
            <span className="rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-extrabold text-indigo-800">Day {planDay}/31</span>
            <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-extrabold text-violet-800">{state.xp} XP</span>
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
          <Dashboard state={state} toggleTask={toggleTask} addMinutes={addMinutes} addXp={addXp} update={update} go={setView} />
        )}
        {view === "plan" && (
          <Plan31 state={state} toggleTask={toggleTask} update={update} currentDay={planDay} />
        )}
        {view === "practice" && <Quiz state={state} update={update} addXp={addXp} />}
        {view === "formulas" && <Formulas state={state} update={update} addXp={addXp} />}
        {view === "mocks" && <Mocks state={state} update={update} addXp={addXp} />}
        {view === "mentor" && <Mentor state={state} />}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 md:px-6">
          <div className="max-w-3xl leading-relaxed">
            <span className="font-bold text-slate-700">JEE Mentor 2027</span> — an independent study aid for a 31-day JEE Main sprint (22 Dec 2026–21 Jan 2027,
            exam from 22 Jan 2027). Not affiliated with NTA, JoSAA or CSAB. Score/percentile estimates and SC closing-rank
            ranges are indicative working targets from recent years — verify dates, pattern and cutoffs on official portals.
            All progress is stored only in this browser (localStorage).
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
