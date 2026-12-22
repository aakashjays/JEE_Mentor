import { useMemo, useState } from "react";
import type { AppState, Subject } from "../types";
import { SUBJECT_COLORS, todayISO, addDaysISO } from "../types";
import { FORMULAS } from "../data/curriculum";
import { Card, SectionTitle, Pill, PrimaryButton } from "../components/ui";

interface Props {
  state: AppState;
  update: (p: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  addXp: (n: number) => void;
  recordActivity: (kind: "formula", label: string, subject?: Subject) => void;
}

const GAPS = [1, 3, 7, 14];
const STAGE_LABEL = ["New", "Due in 1 day", "Due in 3 days", "Due in 7 days", "Mastered (14d)"];

export default function Formulas({ state, update, addXp, recordActivity }: Props) {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState<Subject | "All">("All");
  const [onlyDue, setOnlyDue] = useState(false);

  const today = todayISO();
  const dueDate = (id: string): string | null => {
    const last = state.formulaMastery[id];
    if (!last) return today; // new cards are due now
    const stage = state.formulaStage[id] ?? 0;
    return addDaysISO(last, GAPS[Math.min(stage, 3)]);
  };
  const dueCount = FORMULAS.filter((f) => (dueDate(f.id) ?? today) <= today).length;
  const masteredCount = FORMULAS.filter((f) => (state.formulaStage[f.id] ?? 0) >= 4).length;

  const filtered = useMemo(() => {
    return FORMULAS.filter((f) => {
      if (subject !== "All" && f.subject !== subject) return false;
      if (onlyDue && (dueDate(f.id) ?? today) > today) return false;
      if (query) {
        const q = query.toLowerCase();
        return `${f.title} ${f.formula} ${f.chapter} ${f.tip}`.toLowerCase().includes(q);
      }
      return true;
    }).sort((a, b) => {
      const da = (dueDate(a.id) ?? today) <= today ? 0 : 1;
      const db = (dueDate(b.id) ?? today) <= today ? 0 : 1;
      return da - db;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, subject, onlyDue, state.formulaMastery, state.formulaStage]);

  const revise = (id: string) => {
    const stage = Math.min(4, (state.formulaStage[id] ?? 0) + 1);
    const card = FORMULAS.find((f) => f.id === id);
    update({
      formulaMastery: { ...state.formulaMastery, [id]: todayISO() },
      formulaStage: { ...state.formulaStage, [id]: stage },
    });
    if (card) recordActivity("formula", `Revised formula: ${card.title}`, card.subject);
    addXp(5);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionTitle title="Formula Vault" sub="Spaced repetition: revise a card and it returns after 1 → 3 → 7 → 14 days. Cover, recall aloud, then check — that is how formulas become permanent." />
        <div className="flex gap-2">
          <Pill className="bg-indigo-100 text-indigo-800">{dueCount} due today</Pill>
          <Pill className="bg-emerald-100 text-emerald-800">{masteredCount} mastered</Pill>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search formulas, chapters, tips…"
          className="min-w-56 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 sm:max-w-sm" />
        {(["All", "Physics", "Chemistry", "Maths"] as const).map((s) => (
          <button key={s} onClick={() => setSubject(s)}
            className={`rounded-full px-4 py-2 text-xs font-bold ${subject === s ? "bg-indigo-600 text-white" : "border border-slate-300 bg-white text-slate-600 hover:border-indigo-300"}`}>{s}</button>
        ))}
        <button onClick={() => setOnlyDue(!onlyDue)}
          className={`rounded-full px-4 py-2 text-xs font-bold ${onlyDue ? "bg-amber-500 text-white" : "border border-amber-300 bg-amber-50 text-amber-800"}`}>
          {onlyDue ? "Showing due only" : "Show due today only"}
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((f) => {
          const stage = state.formulaStage[f.id] ?? 0;
          const isDue = (dueDate(f.id) ?? today) <= today;
          return (
            <Card key={f.id} className={`flex flex-col p-5 ${isDue ? "ring-1 ring-amber-300" : ""}`}>
              <div className="flex items-center gap-1.5">
                <Pill className={SUBJECT_COLORS[f.subject].badge}>{f.subject}</Pill>
                <Pill className="bg-slate-100 text-slate-600">{f.chapter}</Pill>
                {isDue && <Pill className="bg-amber-500 text-white">Due today</Pill>}
              </div>
              <h3 className="mt-2.5 font-bold text-slate-900">{f.title}</h3>
              <p className="mt-1.5 flex-1 rounded-lg bg-slate-50 px-3 py-2.5 font-mono text-[13px] leading-relaxed text-indigo-900">{f.formula}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-500"><span className="font-bold text-slate-700">PYQ tip:</span> {f.tip}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{STAGE_LABEL[Math.min(stage, 4)]} · Stage {Math.min(stage, 4)}/4</span>
                <PrimaryButton onClick={() => revise(f.id)} className="!px-3.5 !py-1.5 text-xs">{stage === 0 ? "Mark revised" : "Revise again"}</PrimaryButton>
              </div>
              <div className="mt-2 flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className={`h-1.5 flex-1 rounded-full ${stage > i ? "bg-emerald-500" : "bg-slate-200"}`} />
                ))}
              </div>
            </Card>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <Card className="p-10 text-center text-sm text-slate-500">No cards match this search. Try another keyword or clear the "due only" filter.</Card>
      )}
    </div>
  );
}
