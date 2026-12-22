import { useMemo, useState } from "react";
import type { AppState, Subject } from "../types";
import { SUBJECT_COLORS, prettyDate, todayISO } from "../types";
import { PLAN, PHASES, DAY_TASKS } from "../data/plan";
import { CHAPTERS } from "../data/curriculum";
import { getDayChapters, getChapterLinks } from "../data/lectures";
import { Card, SectionTitle, Pill, ProgressBar, PrimaryButton, GhostButton } from "../components/ui";
import type { ActivityKind } from "../types";

interface Props {
  state: AppState;
  toggleTask: (id: string) => void;
  update: (p: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  recordActivity: (kind: ActivityKind, label: string, subject?: Subject) => void;
  launchPractice: (chapterIds: string[]) => void;
  currentDay: number;
}

const CONF_LABELS = ["Not started", "Weak", "Okay", "Strong"];
const CONF_COLORS = ["bg-slate-200 text-slate-600", "bg-red-100 text-red-700", "bg-amber-100 text-amber-800", "bg-emerald-100 text-emerald-800"];

export default function Plan31({ state, toggleTask, update, recordActivity, launchPractice, currentDay }: Props) {
  const [selected, setSelected] = useState(currentDay);
  const [subjectFilter, setSubjectFilter] = useState<Subject | "All">("All");

  const day = PLAN[selected - 1];
  const tasks = DAY_TASKS(day);
  const dayDone = tasks.filter((t) => state.completedTasks[t.id]).length;

  const overallTasks = useMemo(() => {
    let total = 0, done = 0;
    PLAN.forEach((d) => DAY_TASKS(d).forEach((t) => { total++; if (state.completedTasks[t.id]) done++; }));
    return { total, done, pct: total ? (done / total) * 100 : 0 };
  }, [state.completedTasks]);

  const chapters = CHAPTERS.filter((c) => subjectFilter === "All" || c.subject === subjectFilter);
  const strongCount = CHAPTERS.filter((c) => (state.chapterConfidence[c.id] ?? 0) >= 2).length;

  const setConfidence = (id: string, v: number) => {
    update({ chapterConfidence: { ...state.chapterConfidence, [id]: v } });
    const ch = CHAPTERS.find((c) => c.id === id);
    if (ch) recordActivity("chapter", `Confidence "${CONF_LABELS[v]}": ${ch.name}`, ch.subject);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">31-Day Sprint Plan</h2>
        <p className="mt-1 max-w-3xl text-sm text-slate-500">
          22 Dec 2026 → 21 Jan 2027, exam on 22 Jan 2027. Four phases: formula sweep, PYQ assault, mock war
          room, revision taper. Tap any day to see its timetable. Overall sprint progress:{" "}
          <span className="font-bold text-indigo-700">{overallTasks.done}/{overallTasks.total} tasks ({Math.round(overallTasks.pct)}%)</span>
        </p>
        <div className="mt-3 max-w-xl"><ProgressBar value={overallTasks.pct} /></div>
        <div className="mt-3 flex flex-wrap gap-2">
          <PrimaryButton onClick={() => update({ customStart: todayISO() })} className="!py-2 text-xs">Start my 31-day trial today</PrimaryButton>
          {state.customStart && (
            <GhostButton onClick={() => update({ customStart: null })} className="!py-2 text-xs">Reset to exam-anchored dates (22 Dec start)</GhostButton>
          )}
          <button onClick={() => setSelected(currentDay)} className="rounded-xl px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50">Jump to today (Day {currentDay})</button>
        </div>
      </div>

      {/* Phase cards */}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {PHASES.map((p) => {
          const active = day.phase === p.name;
          return (
            <Card key={p.name} className={`p-4 ${active ? "ring-2 ring-indigo-400" : ""}`}>
              <div className="text-xs font-bold uppercase tracking-wide text-indigo-600">{p.range}</div>
              <h3 className="mt-1 font-bold text-slate-900">{p.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{p.goal}</p>
            </Card>
          );
        })}
      </div>

      {/* Day grid */}
      <Card className="p-4 md:p-5">
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-11">
          {PLAN.map((d) => {
            const isSel = d.day === selected;
            const isToday = d.day === currentDay;
            const t = DAY_TASKS(d);
            const done = t.filter((x) => state.completedTasks[x.id]).length;
            const full = done === t.length;
            return (
              <button key={d.day} onClick={() => setSelected(d.day)}
                className={`rounded-xl border px-1 py-2 text-center transition ${isSel ? "border-indigo-600 bg-indigo-600 text-white shadow" : full ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"}`}>
                <div className="text-base font-extrabold leading-none">{d.day}</div>
                <div className={`mt-0.5 text-[9px] font-semibold ${isSel ? "text-indigo-100" : "text-slate-400"}`}>{prettyDate(d.dateISO).replace(/^[A-Za-z]{3} /, "")}</div>
                <div className={`mx-auto mt-1.5 h-1.5 w-6 rounded-full ${isSel ? "bg-white/40" : "bg-slate-100"}`}>
                  <div className={`h-full rounded-full ${full ? "bg-emerald-500" : "bg-indigo-400"}`} style={{ width: `${(done / t.length) * 100}%` }} />
                </div>
                {isToday && <div className={`mt-1 text-[9px] font-extrabold uppercase ${isSel ? "text-amber-300" : "text-indigo-600"}`}>Today</div>}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Selected day detail */}
      <Card className="p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Pill className="bg-indigo-100 text-indigo-800">{day.phase}</Pill>
            <h3 className="mt-2 text-xl font-extrabold text-slate-900">Day {day.day} · {prettyDate(day.dateISO)} — {day.title}</h3>
            <p className="mt-1 max-w-2xl text-sm text-slate-600"><span className="font-semibold">Mentor:</span> {day.mentorNote}</p>
          </div>
          <div className="text-sm font-bold text-slate-600">{dayDone}/{tasks.length} tasks done</div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {(["Physics", "Chemistry", "Maths"] as Subject[]).map((s) => {
            const ch = getDayChapters(day.day).find((c) => c.subject === s);
            const links = ch ? getChapterLinks(ch) : null;
            return (
              <div key={s} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <Pill className={SUBJECT_COLORS[s].badge}>{s} · 90 min</Pill>
                <p className="mt-2 text-sm font-medium text-slate-800">{s === "Physics" ? day.physics : s === "Chemistry" ? day.chemistry : day.maths}</p>
                {ch && links && (
                  <div className="mt-3 border-t border-slate-200 pt-3">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Target chapter: {ch.name}</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <a href={links.lectureUrl} target="_blank" rel="noreferrer"
                        onClick={() => recordActivity("lecture", `Opened lecture: ${ch.name}`, s)}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700">Watch lecture</a>
                      <a href={links.pyqUrl} target="_blank" rel="noreferrer"
                        onClick={() => recordActivity("lecture", `Opened PYQ video: ${ch.name}`, s)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-indigo-300">PYQ video</a>
                      <button onClick={() => launchPractice([ch.id])}
                        className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-amber-950 hover:bg-amber-300">Practice PYQs</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-indigo-600 px-5 py-4 text-white">
          <div className="min-w-52 flex-1">
            <div className="font-extrabold">One-click PYQs for Day {day.day}</div>
            <div className="text-sm text-indigo-100">20 questions matched to today's three chapters — lecture first, then this.</div>
          </div>
          <button onClick={() => launchPractice(getDayChapters(day.day).map((c) => c.id))}
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-extrabold text-indigo-800 shadow hover:bg-indigo-50">
            Practice today's PYQs
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-indigo-600">PYQ Target</div>
            <p className="mt-1 text-sm text-slate-800">{day.pyqTarget}</p>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-amber-700">Mock / Drill Slot</div>
            <p className="mt-1 text-sm text-slate-800">{day.mock}</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-emerald-700">Revision</div>
            <p className="mt-1 text-sm text-slate-800">{day.revision}</p>
          </div>
        </div>

        <h4 className="mt-5 font-bold text-slate-900">Tick off as you complete</h4>
        <ul className="mt-2 space-y-2">
          {tasks.map((t) => {
            const done = !!state.completedTasks[t.id];
            return (
              <li key={t.id} className={`flex items-start gap-3 rounded-xl border px-3.5 py-2.5 ${done ? "border-emerald-200 bg-emerald-50" : "border-slate-200"}`}>
                <input type="checkbox" checked={done} onChange={() => toggleTask(t.id)} className="mt-0.5 h-5 w-5 cursor-pointer accent-indigo-600" aria-label={t.label} />
                <span className={`flex-1 text-sm ${done ? "text-slate-500 line-through" : "text-slate-800"}`}>{t.label}</span>
                <span className="text-xs font-semibold text-slate-400">{t.minutes} min</span>
              </li>
            );
          })}
        </ul>
      </Card>

      {/* Chapter tracker */}
      <div>
        <SectionTitle title="Chapter Confidence Tracker" sub={`Honest evidence-based ratings (${strongCount}/${CHAPTERS.length} chapters at Okay or Strong). High-weightage chapters marked with dots — repair Weak high-weightage chapters first.`} />
        <div className="mb-4 flex flex-wrap gap-2">
          {(["All", "Physics", "Chemistry", "Maths"] as const).map((s) => (
            <button key={s} onClick={() => setSubjectFilter(s)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold ${subjectFilter === s ? "bg-indigo-600 text-white" : "bg-white border border-slate-300 text-slate-600 hover:border-indigo-300"}`}>{s}</button>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {chapters.map((c) => {
            const conf = state.chapterConfidence[c.id] ?? 0;
            return (
              <Card key={c.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Pill className={SUBJECT_COLORS[c.subject].badge}>{c.subject}</Pill>
                    {c.ncert && <Pill className="ml-1 bg-teal-50 text-teal-700">NCERT</Pill>}
                    <h4 className="mt-2 text-sm font-bold text-slate-900">{c.name}</h4>
                    <p className="mt-0.5 text-xs text-slate-500">{c.pyqFocus}</p>
                  </div>
                  <div className="flex shrink-0 gap-0.5 pt-1" title={`Weightage ${c.weightage}/3`}>
                    {[1, 2, 3].map((i) => (
                      <span key={i} className={`h-2 w-2 rounded-full ${i <= c.weightage ? "bg-amber-500" : "bg-slate-200"}`} />
                    ))}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-1">
                  {CONF_LABELS.map((label, v) => (
                    <button key={label} onClick={() => setConfidence(c.id, v)}
                      className={`rounded-lg px-1 py-1.5 text-[11px] font-bold transition ${conf === v ? CONF_COLORS[v] + " ring-2 ring-slate-300" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
