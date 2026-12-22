import { useMemo, useRef, useState } from "react";
import type { AppState } from "../types";
import { SUBJECT_COLORS, currentPlanDay, todayISO, mockScore } from "../types";
import { PLAN } from "../data/plan";
import { CHAPTERS, FORMULAS } from "../data/curriculum";
import { mentorReply } from "../data/mentor";
import { Card, Pill, PrimaryButton } from "../components/ui";

interface Props { state: AppState }

interface Msg { role: "mentor" | "student"; text: string }

const QUICK = [
  "What is today's plan?",
  "How much score for NIT CSE (SC)?",
  "My Physics is weak — help",
  "Organic Chemistry strategy",
  "31-day revision strategy",
  "Exam day tips for 22 Jan",
  "I keep forgetting formulas",
  "Mock score is stuck",
];

export default function Mentor({ state }: Props) {
  const planDay = currentPlanDay(state);
  const day = PLAN[planDay - 1];

  const statsLine = useMemo(() => {
    const mins = state.minutesByDate[todayISO()] ?? 0;
    return `Day ${planDay} of 31 · ${state.xp} XP · ${mins} focused minutes today · ${state.attempts.length} practice attempts · ${state.mocks.length} mocks logged`;
  }, [state, planDay]);

  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "mentor", text: `Namaste! I am your JEE Mentor. We have ${31 - planDay + 1} days of the sprint left until JEE Main 2027 starts on 22 January. Today is Day ${planDay}: "${day.title}". Your goal is clear — SC category to NIT CSE level (working target 165–195/300). Ask me anything, or tap a quick prompt below.` },
  ]);
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const insights = useMemo(() => {
    const out: string[] = [];
    const weakChapters = CHAPTERS.filter((c) => c.weightage === 3 && (state.chapterConfidence[c.id] ?? 0) < 2);
    if (weakChapters.length) {
      out.push(`High-weightage chapters still below "Okay": ${weakChapters.slice(0, 3).map((c) => `${c.subject} — ${c.name}`).join("; ")}. These are your fastest marks.`);
    }
    const due = FORMULAS.filter((f) => !state.formulaMastery[f.id]).length;
    if (due > 0) out.push(`${due} formula cards have never been revised. The Vault takes about 10 minutes — clear them before tonight's sleep.`);
    const acc = state.attempts.length >= 8
      ? Math.round((state.attempts.filter((a) => a.correct).length / state.attempts.length) * 100) : null;
    if (acc !== null) out.push(`Your drill accuracy so far: ${acc}%. Below 60% means slow down and read solutions immediately after submitting — above 75%, increase difficulty with the Subject Sprint.`);
    if (state.mocks.length) {
      const last = mockScore(state.mocks[state.mocks.length - 1]).total;
      out.push(`Latest mock: ${last}/300. ${last < 165 ? "Still below the NIT CSE SC working band — focus Phase 3 on attempt quality and silly-mistake elimination." : "Inside/near the NIT CSE SC band — now make it consistent; one great mock is luck, three in a row is a seat."}`);
    } else {
      out.push("No mock logged yet. Day 19 starts the daily-mock war room — until then, log at least one full paper this week in the Mocks tab.");
    }
    const mins = state.minutesByDate[todayISO()] ?? 0;
    if (mins === 0) out.push("No focused minutes banked today yet. Start a 25-minute timer session on the Dashboard — small starts beat perfect plans.");
    return out.slice(0, 4);
  }, [state]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const fallback = `Your current standing: ${statsLine}. Today's focus is "${day.title}" — ${day.mentorNote}`;
    const reply = mentorReply(t, fallback);
    setMsgs((m) => [...m, { role: "student", text: t }, { role: "mentor", text: reply }]);
    setDraft("");
    requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }));
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <Card className="flex flex-col overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-100 bg-indigo-700 px-5 py-4 text-white">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-400 text-lg font-extrabold text-amber-950">M</div>
          <div className="min-w-0">
            <div className="font-extrabold">JEE Mentor (in-app coach)</div>
            <div className="text-xs text-indigo-200">{statsLine}</div>
          </div>
          <span className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold sm:flex"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Online · no API key needed</span>
        </div>

        <div className="h-[420px] space-y-3 overflow-y-auto bg-slate-50 px-4 py-4">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === "student" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${m.role === "student" ? "rounded-br-md bg-indigo-600 text-white" : "rounded-bl-md border border-slate-200 bg-white text-slate-800"}`}>
                {m.role === "mentor" && <div className="mb-1 text-[10px] font-extrabold uppercase tracking-wide text-indigo-500">Mentor</div>}
                {m.text}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-slate-100 px-4 py-3">
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {QUICK.map((q) => (
              <button key={q} onClick={() => send(q)} className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100">{q}</button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(draft); }} className="flex gap-2">
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask about today's plan, Physics strategy, NIT CSE cutoff…"
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200" />
            <PrimaryButton onClick={() => send(draft)}>Ask</PrimaryButton>
          </form>
          <p className="mt-1.5 text-[11px] text-slate-400">Rule-based mentor that knows your sprint data. For live Doubt-solving beyond strategy, use your teachers/notes alongside.</p>
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="p-5">
          <h3 className="font-bold text-slate-900">Live mentor insights</h3>
          <p className="text-xs text-slate-500">Recomputed from your tracker, drills and mocks</p>
          <ul className="mt-3 space-y-2.5">
            {insights.map((s, i) => (
              <li key={i} className="rounded-xl bg-indigo-50/70 px-3 py-2.5 text-[13px] leading-relaxed text-slate-700">{s}</li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h3 className="font-bold text-slate-900">Today's mission (Day {planDay})</h3>
          <p className="mt-1 text-sm font-semibold text-indigo-700">{day.title}</p>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{day.mentorNote}</p>
          <div className="mt-3 space-y-1.5">
            <div className="flex gap-2 text-[13px]"><Pill className={SUBJECT_COLORS.Physics.badge}>Physics</Pill><span className="text-slate-700">{day.physics}</span></div>
            <div className="flex gap-2 text-[13px]"><Pill className={SUBJECT_COLORS.Chemistry.badge}>Chemistry</Pill><span className="text-slate-700">{day.chemistry}</span></div>
            <div className="flex gap-2 text-[13px]"><Pill className={SUBJECT_COLORS.Maths.badge}>Maths</Pill><span className="text-slate-700">{day.maths}</span></div>
          </div>
        </Card>
        <Card className="border-amber-100 bg-amber-50/60 p-5">
          <h3 className="font-bold text-amber-900">The one rule of the last 31 days</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-amber-900">No new chapters after Day 18. Depth beats breadth now: PYQs, error-log repair, formula vault, daily mocks in Phase 3, and protected sleep. That loop is what carries an SC-category student to NIT CSE marks — not one more book.</p>
        </Card>
      </div>
    </div>
  );
}
