import { useMemo, useState } from "react";
import type { AppState, MockEntry, Subject } from "../types";
import { SUBJECT_COLORS, mockScore, estimatePercentile, todayISO } from "../types";
import { CUTTOFF_ROWS, EXAM_DAY_CHECKLIST, COUNSELLING_STEPS } from "../data/mentor";
import { Card, SectionTitle, Pill, ProgressBar, PrimaryButton, ScoreChart } from "../components/ui";

interface Props {
  state: AppState;
  update: (p: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  addXp: (n: number) => void;
  recordActivity: (kind: "mock", label: string) => void;
}

const inputCls = "w-full rounded-lg border border-slate-300 px-2.5 py-2 text-center text-sm font-bold outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

function readiness(score: number): Array<{ tier: string; target: number; range: string; pct: number }> {
  return [
    { tier: "Top NIT CSE (Trichy / Rourkela / Warangal / Surathkal) — SC", target: 185, range: "185–210" },
    { tier: "Strong NIT CSE (Calicut / Allahabad / Jaipur) — SC", target: 170, range: "170–185" },
    { tier: "NIT CSE — other NITs & home-state quota — SC", target: 150, range: "150–170" },
    { tier: "NIT / IIIT / GFTI circuits & CSE — expanding options", target: 125, range: "125–150" },
  ].map((r) => ({ ...r, pct: score >= r.target ? 100 : Math.max(0, Math.round((score / r.target) * 100)) }));
}

export default function Mocks({ state, update, addXp, recordActivity }: Props) {
  const [label, setLabel] = useState("");
  const [date, setDate] = useState(todayISO());
  const [vals, setVals] = useState({ pc: 0, pw: 0, cc: 0, cw: 0, mc: 0, mw: 0 });
  const [error, setError] = useState("");
  // target calculator
  const [calc, setCalc] = useState({ pc: 12, pw: 3, cc: 14, cw: 3, mc: 11, mw: 4 });

  const preview = useMemo(() => {
    const p = 4 * vals.pc - vals.pw, c = 4 * vals.cc - vals.cw, m = 4 * vals.mc - vals.mw;
    return { p, c, m, total: p + c + m };
  }, [vals]);

  const calcScore = 4 * (calc.pc + calc.cc + calc.mc) - (calc.pw + calc.cw + calc.mw);
  const tiers = readiness(calcScore);

  const chartPoints = state.mocks.map((m, i) => ({ label: `M${i + 1}`, value: mockScore(m).total }));
  const avgTotal = state.mocks.length ? state.mocks.reduce((a, m) => a + mockScore(m).total, 0) / state.mocks.length : null;
  const best = state.mocks.length ? Math.max(...state.mocks.map((m) => mockScore(m).total)) : null;
  const latest = state.mocks.length ? mockScore(state.mocks[state.mocks.length - 1]).total : null;

  // Attempts lever: when attempts are very low, attempts (not accuracy) is the biggest score driver.
  const latestEntry = state.mocks.length ? state.mocks[state.mocks.length - 1] : null;
  const latestAttempts = latestEntry
    ? latestEntry.phyCorrect + latestEntry.phyWrong + latestEntry.chemCorrect + latestEntry.chemWrong + latestEntry.mathCorrect + latestEntry.mathWrong
    : 0;
  const latestCorrect = latestEntry ? latestEntry.phyCorrect + latestEntry.chemCorrect + latestEntry.mathCorrect : 0;
  const latestAccuracy = latestAttempts > 0 ? latestCorrect / latestAttempts : 0.6;
  const scenarioScore = (attempts: number, acc: number) => {
    const c = Math.round(attempts * acc);
    const w = attempts - c;
    return 4 * c - w;
  };

  const addMock = () => {
    const entries: Array<[string, number]> = [["Physics correct", vals.pc], ["Physics wrong", vals.pw], ["Chemistry correct", vals.cc], ["Chemistry wrong", vals.cw], ["Maths correct", vals.mc], ["Maths wrong", vals.mw]];
    for (const [name, v] of entries) {
      if (Number.isNaN(v) || v < 0 || v > 25) { setError(`${name} must be between 0 and 25 (questions per subject).`); return; }
    }
    if (vals.pc + vals.pw > 25 || vals.cc + vals.cw > 25 || vals.mc + vals.mw > 25) {
      setError("Correct + Wrong cannot exceed 25 per subject in the current JEE Main paper pattern."); return;
    }
    setError("");
    const entry: MockEntry = {
      id: `mock-${Date.now()}`, date, label: label.trim() || `Mock ${state.mocks.length + 1}`,
      phyCorrect: vals.pc, phyWrong: vals.pw, chemCorrect: vals.cc, chemWrong: vals.cw, mathCorrect: vals.mc, mathWrong: vals.mw,
    };
    update({ mocks: [...state.mocks, entry] });
    recordActivity("mock", `Mock logged: ${entry.label} — ${mockScore(entry).total}/300`);
    addXp(40);
    setLabel("");
    setVals({ pc: 0, pw: 0, cc: 0, cw: 0, mc: 0, mw: 0 });
  };

  const removeMock = (id: string) => update({ mocks: state.mocks.filter((m) => m.id !== id) });

  const numField = (labelText: string, v: number, set: (n: number) => void) => (
    <label className="block">
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-400">{labelText}</span>
      <input type="number" min={0} max={25} value={v} onChange={(e) => set(parseInt(e.target.value || "0", 10))} className={inputCls} />
    </label>
  );

  return (
    <div className="space-y-8">
      {/* Trend + stats */}
      <div>
        <SectionTitle title="Mock War Room — Score Analytics" sub="JEE Main pattern: 25 questions per subject, +4 correct / −1 wrong (300 total). Log every full mock — the trend line is your honest forecast." />
        <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
          <Card className="p-5">
            <ScoreChart points={chartPoints} />
            <p className="mt-2 text-xs text-slate-500">Dashed line = working NIT CSE (SC) target. Percentile estimates are indicative — NTA normalises across shifts.</p>
          </Card>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:grid-rows-3">
            <Card className="p-4"><div className="text-[11px] font-bold uppercase text-slate-400">Latest mock</div><div className="text-2xl font-extrabold text-slate-900">{latest !== null ? `${latest}/300` : "—"}</div><div className="text-xs text-slate-500">{latest !== null ? `≈ ${estimatePercentile(latest)} percentile` : "No mock logged yet"}</div></Card>
            <Card className="p-4"><div className="text-[11px] font-bold uppercase text-slate-400">Average of {state.mocks.length} mocks</div><div className="text-2xl font-extrabold text-slate-900">{avgTotal !== null ? `${Math.round(avgTotal)}/300` : "—"}</div><div className="text-xs text-slate-500">{avgTotal !== null ? `≈ ${estimatePercentile(avgTotal)} percentile` : "Aim: stable 175+ by Day 26"}</div></Card>
            <Card className="p-4"><div className="text-[11px] font-bold uppercase text-slate-400">Best mock</div><div className="text-2xl font-extrabold text-slate-900">{best !== null ? `${best}/300` : "—"}</div><div className="text-xs text-slate-500">{best !== null ? "Your ceiling is proven — now make it your average" : "Best score will appear here"}</div></Card>
          </div>
        </div>
      </div>

      {/* Attempts lever — personal diagnostic from the latest mock */}
      <Card className="border-amber-200 bg-amber-50/60 p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">Your biggest lever: attempts, not just marks</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {latestEntry
                ? <>Latest mock: <b>{latestAttempts} attempted</b> of 75, <b>{latestCorrect} correct</b> ({Math.round(latestAccuracy * 100)}% accuracy on attempted). Unattempted questions score 0 but also carry zero risk — growing attempts at similar accuracy is the fastest honest score growth available to you.</>
                : <>Log your first mock below. If attempts are under ~20, this card will show exactly how much score is hiding in unattempted questions at your current accuracy.</>}
            </p>
          </div>
          {latestEntry && <Pill className="bg-amber-500 text-white">{latestAttempts} attempted last mock</Pill>}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[30, 45, 60].map((a) => (
            <div key={a} className="rounded-xl border border-amber-100 bg-white p-4 text-center">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-400">If you attempt {a}</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">≈ {scenarioScore(a, Math.max(latestAccuracy, 0.5))}<span className="text-sm text-slate-400">/300</span></div>
              <div className="text-xs text-slate-500">at ~{Math.round(Math.max(latestAccuracy, 0.5) * 100)}% accuracy (same as now)</div>
              <div className="mt-2 text-[11px] font-bold text-amber-700">
                {a === 30 ? "Next mini-test target" : a === 45 ? "Phase-3 mock target" : "Exam-day stretch target"}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          These are arithmetic scenarios, not promises. Training method: Pass 1 = only questions you can solve confidently in under a minute; park the rest (90-second rule); Pass 2 = medium questions. Speed comes from revised formulas (Formula Vault daily) — attempts grow when recall is automatic.
        </p>
      </Card>

      {/* Log mock + calculator side by side */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5 md:p-6">
          <h3 className="text-lg font-bold text-slate-900">Log a mock test</h3>
          <p className="text-sm text-slate-500">Enter correct & wrong per subject from your paper. Score computes live (+4/−1).</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase text-slate-400">Mock name</span>
              <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={`Mock ${state.mocks.length + 1}`} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500" /></label>
            <label className="block"><span className="mb-1 block text-[11px] font-bold uppercase text-slate-400">Date</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500" /></label>
          </div>
          {(["Physics", "Chemistry", "Maths"] as Subject[]).map((s) => {
            const pre = s === "Physics" ? preview.p : s === "Chemistry" ? preview.c : preview.m;
            return (
              <div key={s} className="mt-4 rounded-xl border border-slate-200 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <Pill className={SUBJECT_COLORS[s].badge}>{s}</Pill>
                  <span className="text-sm font-extrabold text-slate-800">{pre} marks <span className="font-medium text-slate-400">(of 100)</span></span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {s === "Physics" && <>{numField("Correct", vals.pc, (n) => setVals({ ...vals, pc: n }))}{numField("Wrong", vals.pw, (n) => setVals({ ...vals, pw: n }))}</>}
                  {s === "Chemistry" && <>{numField("Correct", vals.cc, (n) => setVals({ ...vals, cc: n }))}{numField("Wrong", vals.cw, (n) => setVals({ ...vals, cw: n }))}</>}
                  {s === "Maths" && <>{numField("Correct", vals.mc, (n) => setVals({ ...vals, mc: n }))}{numField("Wrong", vals.mw, (n) => setVals({ ...vals, mw: n }))}</>}
                </div>
              </div>
            );
          })}
          <div className="mt-4 flex items-center justify-between rounded-xl bg-indigo-50 px-4 py-3">
            <span className="text-sm font-semibold text-indigo-900">Paper score</span>
            <span className="text-xl font-extrabold text-indigo-800">{preview.total}/300 <span className="text-sm font-bold text-indigo-500">≈ {estimatePercentile(preview.total)} %ile</span></span>
          </div>
          {error && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}
          <PrimaryButton onClick={addMock} className="mt-4 w-full">Save mock (+40 XP)</PrimaryButton>
        </Card>

        <Card className="p-5 md:p-6">
          <h3 className="text-lg font-bold text-slate-900">NIT CSE Target Calculator (SC Category)</h3>
          <p className="text-sm text-slate-500">Slide your expected correct/wrong per subject. See instantly which tier you land in. Defaults show a 175-mark plan.</p>
          <div className="mt-4 space-y-4">
            {([
              { s: "Physics" as Subject, c: calc.pc, w: calc.pw, setC: (n: number) => setCalc({ ...calc, pc: n }), setW: (n: number) => setCalc({ ...calc, pw: n }) },
              { s: "Chemistry" as Subject, c: calc.cc, w: calc.cw, setC: (n: number) => setCalc({ ...calc, cc: n }), setW: (n: number) => setCalc({ ...calc, cw: n }) },
              { s: "Maths" as Subject, c: calc.mc, w: calc.mw, setC: (n: number) => setCalc({ ...calc, mc: n }), setW: (n: number) => setCalc({ ...calc, mw: n }) },
            ]).map((row) => (
              <div key={row.s} className="rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center justify-between"><Pill className={SUBJECT_COLORS[row.s].badge}>{row.s}</Pill>
                  <span className="text-sm font-bold text-slate-700">{4 * row.c - row.w} marks</span></div>
                <label className="mt-2 block text-xs font-semibold text-slate-500">Correct: {row.c}</label>
                <input type="range" min={0} max={25} value={row.c} onChange={(e) => row.setC(parseInt(e.target.value, 10))} className="w-full accent-indigo-600" />
                <label className="block text-xs font-semibold text-slate-500">Wrong: {row.w}</label>
                <input type="range" min={0} max={15} value={row.w} onChange={(e) => row.setW(parseInt(e.target.value, 10))} className="w-full accent-red-400" />
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-gradient-to-r from-indigo-700 to-indigo-600 px-4 py-3.5 text-white">
            <div className="flex items-baseline justify-between">
              <span className="font-semibold">Projected score</span>
              <span className="text-2xl font-extrabold">{calcScore}/300</span>
            </div>
            <div className="text-sm text-indigo-200">≈ {estimatePercentile(calcScore)} percentile (indicative, normalised)</div>
          </div>
          <div className="mt-4 space-y-3">
            {tiers.map((t) => (
              <div key={t.tier}>
                <div className="flex justify-between text-xs"><span className="font-semibold text-slate-700">{t.tier} <span className="text-slate-400">({t.range})</span></span><span className={`font-extrabold ${t.pct >= 100 ? "text-emerald-600" : "text-amber-600"}`}>{t.pct >= 100 ? "IN ZONE" : `${t.pct}%`}</span></div>
                <div className="mt-1"><ProgressBar value={t.pct} colorClass={t.pct >= 100 ? "bg-emerald-500" : "bg-amber-500"} height="h-2" /></div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            The default plan above is 47 correct and 13 wrong across 75 questions: 4×47 − 13 = 175 marks.
            That is the working NIT CSE (SC) band. Accuracy is worth more than extra attempts — every wrong answer costs
            a 5-mark swing versus a correct one (the +4 you miss plus the −1 you pay).
          </p>
        </Card>
      </div>

      {/* Mock history */}
      {state.mocks.length > 0 && (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 p-5"><h3 className="font-bold text-slate-900">Mock history</h3></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-2.5">Mock</th><th className="px-4 py-2.5">Date</th><th className="px-4 py-2.5">Physics</th><th className="px-4 py-2.5">Chemistry</th><th className="px-4 py-2.5">Maths</th><th className="px-4 py-2.5">Total</th><th className="px-4 py-2.5">≈ %ile</th><th className="px-4 py-2.5" /></tr></thead>
              <tbody>
                {[...state.mocks].reverse().map((m) => {
                  const s = mockScore(m);
                  return (
                    <tr key={m.id} className="border-t border-slate-100">
                      <td className="px-4 py-2.5 font-bold text-slate-800">{m.label}</td>
                      <td className="px-4 py-2.5 text-slate-500">{m.date}</td>
                      <td className="px-4 py-2.5">{s.phy} <span className="text-xs text-slate-400">({m.phyCorrect}✓ {m.phyWrong}✗)</span></td>
                      <td className="px-4 py-2.5">{s.chem} <span className="text-xs text-slate-400">({m.chemCorrect}✓ {m.chemWrong}✗)</span></td>
                      <td className="px-4 py-2.5">{s.math} <span className="text-xs text-slate-400">({m.mathCorrect}✓ {m.mathWrong}✗)</span></td>
                      <td className="px-4 py-2.5 font-extrabold text-indigo-700">{s.total}</td>
                      <td className="px-4 py-2.5 text-slate-600">{estimatePercentile(s.total)}</td>
                      <td className="px-4 py-2.5"><button onClick={() => removeMock(m.id)} className="text-xs font-bold text-red-500 hover:underline">Delete</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Cutoff table */}
      <div>
        <SectionTitle title="Indicative SC Closing Ranks — NIT CSE (JoSAA recent years)" sub="Approximate ranges from recent JoSAA closing ranks (All-India quota unless noted). Paper difficulty shifts these every year — always verify on the official JoSAA portal before choice filling. Use them as targets, not promises." />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {CUTTOFF_ROWS.map((r) => (
            <Card key={r.institute} className="p-5">
              <div className="flex items-center justify-between">
                <Pill className={r.tier === "Top NIT" ? "bg-indigo-600 text-white" : r.tier === "Strong NIT" ? "bg-indigo-100 text-indigo-800" : "bg-emerald-100 text-emerald-800"}>{r.tier}</Pill>
                <span className="text-right"><span className="block text-[10px] font-bold uppercase text-slate-400">Indicative score</span><span className="font-extrabold text-slate-900">{r.indicativeScore}</span></span>
              </div>
              <h3 className="mt-2 font-bold text-slate-900">{r.institute}</h3>
              <p className="mt-1 text-sm"><span className="text-slate-500">SC closing rank: </span><span className="font-bold text-indigo-700">{r.scClosingRankApprox}</span></p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{r.note}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Counselling + exam day */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5 md:p-6">
          <h3 className="text-lg font-bold text-slate-900">After JEE Main: JoSAA / CSAB Roadmap (SC)</h3>
          <div className="mt-4 space-y-4">
            {COUNSELLING_STEPS.map((s) => (
              <div key={s.step} className="flex gap-3">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">{s.step.split(".")[0].replace("Step ", "")}</div>
                <div><div className="font-bold text-slate-900">{s.step}</div><p className="mt-0.5 text-sm leading-relaxed text-slate-600">{s.detail}</p></div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5 md:p-6">
          <h3 className="text-lg font-bold text-slate-900">Exam Day Checklist — 22 Jan 2027</h3>
          <ul className="mt-4 space-y-2.5">
            {EXAM_DAY_CHECKLIST.map((c, i) => (
              <li key={i} className="flex gap-2.5 text-sm text-slate-700">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-emerald-100 text-[10px] font-extrabold text-emerald-700">{i + 1}</span>{c}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
