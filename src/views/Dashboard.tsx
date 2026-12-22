import { useEffect, useMemo, useRef, useState } from "react";
import type { AppState, Subject } from "../types";
import { SUBJECT_COLORS, EXAM_DATE_ISO, currentPlanDay, mockScore, estimatePercentile, todayISO, addDaysISO } from "../types";
import { PLAN, DAY_TASKS, PHASES } from "../data/plan";
import { CHAPTERS, FORMULAS } from "../data/curriculum";
import { QUESTIONS } from "../data/questions";
import { Card, ProgressBar, Stat, Pill, PrimaryButton, GhostButton } from "../components/ui";
import RobotMentor, { type RobotMood } from "../components/RobotMentor";
import type { ActivityKind } from "../types";

export type ViewKey = "dashboard" | "plan" | "practice" | "formulas" | "mocks" | "mentor" | "doubts";

interface Props {
  state: AppState;
  toggleTask: (id: string) => void;
  addMinutes: (m: number) => void;
  addXp: (n: number) => void;
  update: (p: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  recordActivity: (kind: ActivityKind, label: string, subject?: Subject) => void;
  mood: RobotMood;
  onTodayPYQs: () => void;
  go: (v: ViewKey) => void;
}

function useCountdown(targetISO: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = new Date(targetISO).getTime() - now;
  const past = diff <= 0;
  const s = Math.max(0, Math.floor(Math.abs(diff) / 1000));
  return {
    past,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    mins: Math.floor((s % 3600) / 60),
    secs: s % 60,
  };
}

function FocusTimer({ addMinutes, addXp, focusSubject, setFocusSubject, onSessionComplete }: { addMinutes: (m: number) => void; addXp: (n: number) => void; focusSubject: Subject; setFocusSubject: (s: Subject) => void; onSessionComplete: (mins: number, subject: Subject) => void }) {
  const [duration, setDuration] = useState(50);
  const [remaining, setRemaining] = useState(50 * 60);
  const [running, setRunning] = useState(false);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(t);
          setRunning(false);
          if (!doneRef.current) {
            doneRef.current = true;
            addMinutes(duration);
            addXp(30);
            onSessionComplete(duration, focusSubject);
          }
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, duration, addMinutes, addXp]);

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const pct = ((duration * 60 - remaining) / (duration * 60)) * 100;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-900">Focus Timer</h3>
        <Pill className="bg-indigo-50 text-indigo-700">{focusSubject}</Pill>
      </div>
      <p className="mt-1 text-xs text-slate-500">Complete a full session to bank study minutes + 30 XP toward today's total.</p>
      <div className="mt-4 text-center">
        <div className="text-5xl font-extrabold tabular-nums text-slate-900">{mm}:{ss}</div>
        <div className="mx-auto mt-3 max-w-xs"><ProgressBar value={pct} colorClass="bg-indigo-500" /></div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {[25, 50, 90].map((d) => (
          <button key={d} onClick={() => { setDuration(d); setRemaining(d * 60); setRunning(false); doneRef.current = false; }}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${duration === d ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
            {d} min
          </button>
        ))}
        <select value={focusSubject} onChange={(e) => setFocusSubject(e.target.value as Subject)}
          className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold text-slate-700">
          <option>Physics</option><option>Chemistry</option><option>Maths</option>
        </select>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        <PrimaryButton onClick={() => { doneRef.current = false; setRunning(!running); }}>{running ? "Pause" : remaining === duration * 60 ? "Start focus" : "Resume"}</PrimaryButton>
        <GhostButton onClick={() => { setRunning(false); setRemaining(duration * 60); doneRef.current = false; }}>Reset</GhostButton>
      </div>
    </Card>
  );
}

export default function Dashboard({ state, toggleTask, addMinutes, addXp, update, recordActivity, mood, onTodayPYQs, go }: Props) {
  const cd = useCountdown(EXAM_DATE_ISO);
  const planDayNum = currentPlanDay(state);
  const day = PLAN[planDayNum - 1];
  const tasks = DAY_TASKS(day);
  const doneCount = tasks.filter((t) => state.completedTasks[t.id]).length;
  const dayPct = tasks.length ? (doneCount / tasks.length) * 100 : 0;

  const minutesToday = state.minutesByDate[todayISO()] ?? 0;
  const level = Math.floor(state.xp / 200) + 1;
  const xpInLevel = state.xp % 200;

  const subjectMastery = useMemo(() => {
    const subjects: Subject[] = ["Physics", "Chemistry", "Maths"];
    return subjects.map((sub) => {
      const chs = CHAPTERS.filter((c) => c.subject === sub);
      const conf = chs.reduce((a, c) => a + (state.chapterConfidence[c.id] ?? 0), 0);
      const confPct = (conf / (chs.length * 3)) * 100;
      const atts = state.attempts.filter((a) => a.subject === sub);
      const acc = atts.length ? (atts.filter((a) => a.correct).length / atts.length) * 100 : 0;
      const blended = atts.length >= 5 ? confPct * 0.5 + acc * 0.5 : confPct;
      return { sub, confPct, acc, blended, attempts: atts.length };
    });
  }, [state]);

  const lastMockAvg = useMemo(() => {
    if (!state.mocks.length) return null;
    const totals = state.mocks.map((m) => mockScore(m).total);
    const avg = totals.reduce((a, b) => a + b, 0) / totals.length;
    const last = totals[totals.length - 1];
    return { avg, last, count: totals.length };
  }, [state.mocks]);

  const formulaeDue = FORMULAS.filter((f) => {
    const last = state.formulaMastery[f.id];
    if (!last) return true;
    const stage = state.formulaStage[f.id] ?? 0;
    const gaps = [1, 3, 7, 14];
    const due = new Date(last + "T00:00:00").getTime() + gaps[Math.min(stage, 3)] * 86400000;
    return Date.now() >= due;
  }).length;

  const wrongRecent = state.attempts.filter((a) => !a.correct).length;

  const insight = useMemo(() => {
    const sorted = [...subjectMastery].sort((a, b) => a.blended - b.blended);
    const weak = sorted[0];
    if (state.attempts.length < 5 && !state.mocks.length) {
      return "No practice data yet. Start with today's Daily Drill in the Practice tab — after 10 questions I can pinpoint your weakest subject exactly.";
    }
    if (weak.blended < 35) {
      return `${weak.sub} is your biggest mark leak right now (${Math.round(weak.blended)}% readiness). Today: finish its Formula Vault cards, then a ${weak.sub} sprint drill. One subject at a time beats spreading thin.`;
    }
    if (wrongRecent >= 10) {
      return `You have ${wrongRecent} recent wrong answers sitting in your error history. Re-attempting yesterday's mistakes is the single highest-value habit in Phase 2. Hit "Weak-topic drill" in Practice.`;
    }
    if (lastMockAvg && state.mocks.length) {
      const lm = state.mocks[state.mocks.length - 1];
      const attempts = lm.phyCorrect + lm.phyWrong + lm.chemCorrect + lm.chemWrong + lm.mathCorrect + lm.mathWrong;
      if (attempts <= 20) {
        return `Latest mock: only ${attempts} questions attempted — that is your biggest mark leak, bigger than accuracy. Most students in this spot don't lack knowledge, they lack attempts: first-pass easy questions, 90-second skip rule, and daily timed drills. Target: 30 attempts in your next mini-test, 45 in Phase-3 mocks. Every extra sensible attempt is a mark left on the table right now.`;
      }
    }
    if (lastMockAvg && lastMockAvg.last < 140) {
      return `Latest mock ${Math.round(lastMockAvg.last)}/300. The gap to the NIT CSE SC band (165-195) closes fastest by fixing silly mistakes and attempt order — analyse your last mock row-by-row tonight.`;
    }
    return `Momentum is building: ${state.xp} XP, Day ${planDayNum} of 31. Keep the daily loop — subject blocks, PYQs, mock slot, revision — and protect sleep from Day 27.`;
  }, [subjectMastery, state.attempts.length, wrongRecent, lastMockAvg, state.xp, planDayNum]);

  const phaseIdx = planDayNum <= 7 ? 0 : planDayNum <= 18 ? 1 : planDayNum <= 26 ? 2 : 3;

  // --- Auto-tracker derived data (watches everything automatically) ---
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const iso = addDaysISO(todayISO(), i - 6);
    return { iso, label: new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { weekday: "narrow" }), mins: state.minutesByDate[iso] ?? 0 };
  });
  const max7 = Math.max(60, ...last7.map((d) => d.mins));
  const subjectToday = (["Physics", "Chemistry", "Maths"] as Subject[]).map((s) => ({
    s, mins: state.subjectMinutes[`${todayISO()}|${s}`] ?? 0,
  }));
  const maxSubToday = Math.max(30, ...subjectToday.map((x) => x.mins));
  const attemptsToday = state.attempts.filter((a) => new Date(a.at).toDateString() === new Date().toDateString()).length;
  const lecturesOpened = state.activities.filter((a) => a.kind === "lecture").length;

  return (
    <div className="space-y-5">
      {/* Hero countdown */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-900 text-white shadow-lg">
        <div className="grid gap-6 p-6 md:grid-cols-[1.5fr_1fr] md:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Pill className="bg-amber-400 text-amber-950">{state.targetGoal || "NIT CSE (SC Category)"} Target</Pill>
              <Pill className="bg-white/15 text-white">JEE Main 2027 · Starts 22 Jan 2027, 9:00 AM</Pill>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight md:text-4xl">
              {cd.past ? "Exam window started — revision mode" : `${cd.days} days to your NIT CSE shot`}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-indigo-100 md:text-base">
              A 31-day digital mentor for PCM: daily mission, PYQ drills, formula vault, mock analytics and a
              personal coach — built to take an SC-category student to NIT CSE level marks (working target 165–195/300).
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => go("plan")} className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-800 shadow transition hover:bg-indigo-50">Open today's plan</button>
              <button onClick={() => go("practice")} className="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-amber-950 shadow transition hover:bg-amber-300">Start today's drill</button>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2 self-center text-center">
            {[{ v: cd.days, l: "Days" }, { v: cd.hours, l: "Hours" }, { v: cd.mins, l: "Mins" }, { v: cd.secs, l: "Secs" }].map((u) => (
              <div key={u.l} className="rounded-2xl bg-white/10 px-2 py-3 backdrop-blur">
                <div className="text-2xl font-extrabold tabular-nums md:text-3xl">{String(u.v).padStart(2, "0")}</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">{u.l}</div>
              </div>
            ))}
            <div className="col-span-4 mt-1 text-xs text-indigo-200">
              Trial Day <span className="font-bold text-white">{planDayNum} of 31</span> · {PHASES[phaseIdx].name}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 border-t border-white/10 px-6 py-3">
          {PHASES.map((p, i) => (
            <span key={p.name} className={`rounded-full px-3 py-1 text-[11px] font-semibold ${i === phaseIdx ? "bg-amber-400 text-amber-950" : "bg-white/10 text-indigo-100"}`}>{p.range} · {p.name.split("—")[1]?.trim().split("+")[0]}</span>
          ))}
        </div>
      </div>

      {/* 3D Robot Mentor */}
      <RobotMentor
        state={state}
        mood={mood}
        onTodayPYQs={onTodayPYQs}
        onOpenDoubts={() => go("doubts")}
        onOpenMentor={() => go("mentor")}
        recordActivity={recordActivity}
      />

      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-4"><Stat label="Mentor XP · Level" value={`${state.xp}`} sub={`Level ${level} — ${200 - xpInLevel} XP to Level ${level + 1}`} /></Card>
        <Card className="p-4"><Stat label="Study minutes today" value={`${minutesToday}`} sub="Bank minutes with the Focus Timer" /></Card>
        <Card className="p-4">
          <Stat label="Latest mock" value={lastMockAvg ? `${Math.round(lastMockAvg.last)}/300` : "—"} sub={lastMockAvg ? `Avg ${Math.round(lastMockAvg.avg)} · ≈ ${estimatePercentile(lastMockAvg.avg)} percentile (indicative)` : "Log a mock in Mocks & Target"} />
        </Card>
        <Card className="p-4"><Stat label="Formulas due today" value={`${formulaeDue}`} sub={`${wrongRecent} wrong answers awaiting repair`} /></Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* Today's mission */}
        <Card className="p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-indigo-600">Today · Day {day.day} · {new Date(day.dateISO + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</div>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900">{day.title}</h2>
              <p className="mt-1 text-sm text-slate-600"><span className="font-semibold text-slate-800">Mentor note:</span> {day.mentorNote}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-indigo-700">{Math.round(dayPct)}%</div>
              <div className="text-xs text-slate-500">{doneCount}/{tasks.length} tasks</div>
            </div>
          </div>
          <div className="mt-3"><ProgressBar value={dayPct} /></div>
          <ul className="mt-4 space-y-2">
            {tasks.map((t) => {
              const done = !!state.completedTasks[t.id];
              const color = SUBJECT_COLORS[t.subject as Subject] ?? null;
              return (
                <li key={t.id} className={`flex items-start gap-3 rounded-xl border px-3.5 py-2.5 ${done ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white hover:border-indigo-200"}`}>
                  <input type="checkbox" checked={done} onChange={() => toggleTask(t.id)} className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-indigo-600" aria-label={t.label} />
                  <div className="min-w-0 flex-1">
                    <span className={`text-sm ${done ? "text-slate-500 line-through" : "font-medium text-slate-800"}`}>{t.label}</span>
                  </div>
                  {color && <Pill className={color.badge}>{t.subject}</Pill>}
                  <span className="shrink-0 text-xs font-semibold text-slate-400">{t.minutes}m</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-slate-500">Each completed task earns 20 XP. Untick to undo. Progress is saved on this device automatically.</p>
        </Card>

        <div className="space-y-5">
          <FocusTimer addMinutes={addMinutes} addXp={addXp} focusSubject={state.focusSubject} setFocusSubject={(s) => update({ focusSubject: s })}
            onSessionComplete={(mins, subject) => {
              const key = `${todayISO()}|${subject}`;
              recordActivity("timer", `Focus session: ${mins} min ${subject}`, subject);
              update((s) => ({ subjectMinutes: { ...s.subjectMinutes, [key]: (s.subjectMinutes[key] ?? 0) + mins } }));
            }} />

          {/* Mentor insight */}
          <Card className="border-indigo-100 bg-indigo-50/60 p-5">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-extrabold text-white">M</div>
              <div>
                <h3 className="font-bold text-slate-900">Your Mentor's insight</h3>
                <p className="text-xs text-slate-500">Computed live from your drills, mocks & tracker</p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{insight}</p>
            <button onClick={() => go("mentor")} className="mt-3 text-sm font-bold text-indigo-700 hover:underline">Ask your mentor →</button>
          </Card>

          {/* Subject readiness */}
          <Card className="p-5">
            <h3 className="font-bold text-slate-900">Subject readiness</h3>
            <p className="text-xs text-slate-500">Blend of chapter confidence + drill accuracy ({QUESTIONS.length} questions in bank)</p>
            <div className="mt-4 space-y-4">
              {subjectMastery.map((s) => (
                <div key={s.sub}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-800">{s.sub}</span>
                    <span className="text-xs text-slate-500">{Math.round(s.blended)}% · {s.attempts} attempts</span>
                  </div>
                  <ProgressBar value={s.blended} colorClass={SUBJECT_COLORS[s.sub].bar} />
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <GhostButton onClick={() => go("plan")} className="flex-1 !py-2 text-xs">Chapter tracker</GhostButton>
              <GhostButton onClick={() => go("formulas")} className="flex-1 !py-2 text-xs">Formula vault ({formulaeDue} due)</GhostButton>
            </div>
          </Card>
        </div>
      </div>

      {/* Auto-Tracker — watches all work automatically */}
      <Card className="p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Auto-Tracker</h2>
            <p className="mt-0.5 max-w-2xl text-sm text-slate-500">
              Robo Mentor logs every task, timer session, lecture opened, drill, formula revision, mock and doubt
              automatically — you never fill a register. It judges your week from this data.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Pill className="bg-indigo-100 text-indigo-800">{attemptsToday} questions today</Pill>
            <Pill className="bg-violet-100 text-violet-800">{lecturesOpened} lectures opened</Pill>
            <Pill className="bg-emerald-100 text-emerald-800">{state.activities.length} actions tracked</Pill>
          </div>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-3">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-400">Study minutes — last 7 days</h3>
            <div className="mt-3 flex items-end gap-2" style={{ height: 120 }}>
              {last7.map((d) => (
                <div key={d.iso} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[10px] font-bold text-slate-500">{d.mins > 0 ? d.mins : ""}</span>
                  <div className="w-full rounded-t-lg bg-indigo-500 transition-all" style={{ height: `${Math.max(3, (d.mins / max7) * 88)}px`, opacity: d.iso === todayISO() ? 1 : 0.55 }} />
                  <span className={`text-[10px] font-bold ${d.iso === todayISO() ? "text-indigo-700" : "text-slate-400"}`}>{d.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">Bank minutes by completing Focus Timer sessions.</p>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-400">Subject minutes today</h3>
            <div className="mt-3 space-y-3">
              {subjectToday.map((x) => (
                <div key={x.s}>
                  <div className="mb-1 flex justify-between text-sm"><span className="font-semibold text-slate-800">{x.s}</span><span className="text-xs font-bold text-slate-500">{x.mins} min</span></div>
                  <ProgressBar value={(x.mins / maxSubToday) * 100} colorClass={SUBJECT_COLORS[x.s].bar} height="h-2" />
                </div>
              ))}
              {subjectToday.every((x) => x.mins === 0) && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">No timer minutes yet today — Robo Mentor suggests a 25-minute Physics focus to start the chain.</p>
              )}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-slate-50 px-2 py-2.5"><div className="text-lg font-extrabold text-slate-900">{Object.values(state.completedTasks).filter(Boolean).length}</div><div className="text-[10px] font-bold uppercase text-slate-400">Tasks done<br />all sprint</div></div>
              <div className="rounded-xl bg-slate-50 px-2 py-2.5"><div className="text-lg font-extrabold text-slate-900">{state.doubts.filter((d) => d.status === "open").length}</div><div className="text-[10px] font-bold uppercase text-slate-400">Open<br />doubts</div></div>
              <div className="rounded-xl bg-slate-50 px-2 py-2.5"><div className="text-lg font-extrabold text-slate-900">{state.mocks.length}</div><div className="text-[10px] font-bold uppercase text-slate-400">Mocks<br />logged</div></div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-400">Latest activity (auto-logged)</h3>
            <ul className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-1">
              {state.activities.slice(0, 12).map((a) => (
                <li key={a.id} className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.kind === "quiz" ? "bg-emerald-500" : a.kind === "timer" ? "bg-indigo-500" : a.kind === "lecture" ? "bg-violet-500" : a.kind === "doubt" ? "bg-amber-500" : a.kind === "mock" ? "bg-red-500" : "bg-slate-400"}`} />
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-slate-800" title={a.label}>{a.label}</div>
                    <div className="text-[11px] text-slate-400">{new Date(a.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</div>
                  </div>
                </li>
              ))}
              {state.activities.length === 0 && (
                <li className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-500">
                  Nothing tracked yet. Tick a task, open a lecture, or start the timer — Robo Mentor is watching and will log it here.
                </li>
              )}
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
