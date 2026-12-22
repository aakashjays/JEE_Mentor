import { useEffect, useMemo, useRef, useState } from "react";
import type { AppState, Question, Subject } from "../types";
import { SUBJECT_COLORS, todayISO, currentPlanDay } from "../types";
import { QUESTIONS, pickQuestions, shuffle } from "../data/questions";
import { getQuestionsForChapters, getDayChapters } from "../data/lectures";
import { Card, SectionTitle, Pill, ProgressBar, PrimaryButton, GhostButton } from "../components/ui";
import type { ViewKey } from "./Dashboard";

export interface QuizLaunch { nonce: number; chapterIds: string[] }

interface Props {
  state: AppState;
  update: (p: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  addXp: (n: number) => void;
  launch: QuizLaunch | null;
  go: (v: ViewKey) => void;
  onSessionResult: (correct: number, total: number, wrong: number) => void;
}

type ModeId = "today" | "daily" | "subject" | "rapid" | "mock" | "weak";
const MODES: Array<{ id: ModeId; title: string; desc: string; count: number; minutes: number }> = [
  { id: "today", title: "Today's PYQs", desc: "20 questions matched to today's 3 target chapters — launch lectures first, then this.", count: 20, minutes: 30 },
  { id: "daily", title: "Daily Drill", desc: "10 mixed questions across PCM — today's warm-up.", count: 10, minutes: 15 },
  { id: "subject", title: "Subject Sprint", desc: "15 questions from one subject. Pick below.", count: 15, minutes: 25 },
  { id: "rapid", title: "Rapid Fire (Easy)", desc: "12 easy questions, exam-tempo confidence builder.", count: 12, minutes: 12 },
  { id: "mock", title: "Full Mock Mini", desc: "30 questions (10 per subject) in 60 minutes — Phase-3 style.", count: 30, minutes: 60 },
  { id: "weak", title: "Weak-Topic Repair", desc: "Re-attempt questions you previously got wrong.", count: 15, minutes: 25 },
];

function buildPool(mode: ModeId, subject: Subject, state: AppState, chapterIds?: string[]): Question[] {
  if (mode === "today") {
    const ids = chapterIds && chapterIds.length ? chapterIds : getDayChapters(currentPlanDay(state)).map((c) => c.id);
    return getQuestionsForChapters(ids, 20);
  }
  if (mode === "subject") return pickQuestions(QUESTIONS.filter((q) => q.subject === subject), 15);
  if (mode === "rapid") return pickQuestions(QUESTIONS.filter((q) => q.difficulty === "Easy"), 12);
  if (mode === "mock") {
    const per: Question[] = [];
    (["Physics", "Chemistry", "Maths"] as Subject[]).forEach((s) => per.push(...pickQuestions(QUESTIONS.filter((q) => q.subject === s), 10)));
    return shuffle(per);
  }
  if (mode === "weak") {
    const wrongIds = new Set(state.attempts.filter((a) => !a.correct).map((a) => a.qid));
    const wrong = QUESTIONS.filter((q) => wrongIds.has(q.id));
    if (wrong.length >= 5) return shuffle(wrong).slice(0, 15);
    return pickQuestions(QUESTIONS, 15);
  }
  return pickQuestions(QUESTIONS, 10);
}

function isCorrect(q: Question, given: string | undefined): boolean {
  if (given === undefined || given === "") return false;
  if (q.type === "mcq") return Number(given) === q.answer;
  const v = parseFloat(given);
  if (Number.isNaN(v)) return false;
  return Math.abs(v - q.answer) <= Math.max(0.02, Math.abs(q.answer) * 0.02);
}

export default function Quiz({ state, update, addXp, launch, go, onSessionResult }: Props) {
  const [mode, setMode] = useState<ModeId>("daily");
  const [subject, setSubject] = useState<Subject>("Physics");
  const [paper, setPaper] = useState<Question[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [intInput, setIntInput] = useState("");
  const timerRef = useRef<number | null>(null);
  const answersRef = useRef<Record<string, string>>({});
  useEffect(() => { answersRef.current = answers; }, [answers]);

  const wrongCount = state.attempts.filter((a) => !a.correct).length;
  const totalAttempts = state.attempts.length;
  const overallAcc = totalAttempts ? Math.round((state.attempts.filter((a) => a.correct).length / totalAttempts) * 100) : 0;

  useEffect(() => {
    if (!paper || submitted) return;
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) { submit(true); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paper, submitted]);

  const startWithPool = (qs: Question[], minutes: number) => {
    setPaper(qs);
    setIdx(0);
    setAnswers({});
    answersRef.current = {};
    setMarked(new Set());
    setSubmitted(false);
    setIntInput("");
    setSecondsLeft(minutes * 60);
  };

  const start = () => {
    const qs = buildPool(mode, subject, state);
    const m = MODES.find((x) => x.id === mode)!;
    startWithPool(qs, m.minutes);
  };

  // One-click launch from Dashboard robot / 31-Day Plan ("Practice today's PYQs")
  const lastLaunchRef = useRef(0);
  useEffect(() => {
    if (launch && launch.nonce !== lastLaunchRef.current) {
      lastLaunchRef.current = launch.nonce;
      setMode("today");
      startWithPool(buildPool("today", subject, state, launch.chapterIds), 30);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launch]);

  const current = paper?.[idx];

  const setAnswer = (qid: string, val: string) => {
    setAnswers((a) => ({ ...a, [qid]: val }));
    if (current?.type === "integer") setIntInput(val);
  };

  const submit = (auto = false) => {
    if (!paper || submitted) return;
    setSubmitted(true);
    const finalAnswers = auto ? answersRef.current : answers;
    // keep the ref in sync so the results view scores the same answers
    answersRef.current = finalAnswers;
    setAnswers(finalAnswers);
    const newAttempts = paper.map((q) => ({
      qid: q.id, subject: q.subject, correct: isCorrect(q, finalAnswers[q.id]), at: new Date().toISOString(),
    }));
    const correctCount = newAttempts.filter((a) => a.correct).length;
    const modeTitle = MODES.find((m) => m.id === mode)?.title ?? "Drill";
    update({
      attempts: [...newAttempts, ...state.attempts].slice(0, 300),
      quizSessions: state.quizSessions + 1,
      activities: [
        { id: `act-${Date.now()}`, at: new Date().toISOString(), kind: "quiz" as const, label: `${modeTitle}: ${correctCount}/${paper.length} correct` },
        ...state.activities,
      ].slice(0, 250),
      minutesByDate: { ...state.minutesByDate, [todayISO()]: (state.minutesByDate[todayISO()] ?? 0) + Math.round((MODES.find((m) => m.id === mode)?.minutes ?? 15) / 2) },
    });
    addXp(correctCount * 5 + 20);
    onSessionResult(correctCount, paper.length, paper.length - correctCount);
    if (auto) { /* time-up auto submit */ }
  };

  const results = useMemo(() => {
    if (!paper || !submitted) return null;
    let score = 0, correct = 0, wrong = 0, skipped = 0;
    const bySub: Record<Subject, { c: number; w: number; s: number }> = {
      Physics: { c: 0, w: 0, s: 0 }, Chemistry: { c: 0, w: 0, s: 0 }, Maths: { c: 0, w: 0, s: 0 },
    };
    paper.forEach((q) => {
      const given = answers[q.id];
      if (given === undefined || given === "") { skipped++; bySub[q.subject].s++; if (q.type === "mcq") score -= 1; return; }
      if (isCorrect(q, given)) { correct++; score += 4; bySub[q.subject].c++; }
      else { wrong++; bySub[q.subject].w++; score -= q.type === "mcq" ? 1 : 0; }
    });
    return { score, correct, wrong, skipped, bySub, max: paper.length * 4 };
  }, [paper, submitted, answers]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  // ---------- Setup / results hub ----------
  if (!paper) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle title="Practice Arena" sub="JEE-pattern scoring: MCQ +4 / −1 · Integer +4 / 0. Every attempt feeds your error log and mentor insights." />
          <div className="flex gap-2">
            <Pill className="bg-indigo-100 text-indigo-800">{state.quizSessions} sessions done</Pill>
            <Pill className="bg-emerald-100 text-emerald-800">{totalAttempts ? `${overallAcc}% lifetime accuracy` : "No attempts yet"}</Pill>
            <Pill className="bg-red-100 text-red-700">{wrongCount} questions to repair</Pill>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {MODES.map((m) => (
            <button key={m.id} onClick={() => setMode(m.id)}
              className={`rounded-2xl border p-5 text-left transition ${mode === m.id ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200" : "border-slate-200 bg-white hover:border-indigo-300"}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">{m.title}</h3>
                <Pill className={mode === m.id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}>{m.count} Q · {m.minutes} min</Pill>
              </div>
              <p className="mt-1.5 text-sm text-slate-500">{m.desc}</p>
              {m.id === "weak" && wrongCount === 0 && <p className="mt-1 text-xs font-semibold text-amber-700">Attempt a drill first — this will then pull only your mistakes.</p>}
            </button>
          ))}
          <Card className="p-5">
            <h3 className="font-bold text-slate-900">Subject for Sprint</h3>
            <p className="mt-1 text-sm text-slate-500">Applies to the Subject Sprint mode.</p>
            <div className="mt-3 flex gap-2">
              {(["Physics", "Chemistry", "Maths"] as Subject[]).map((s) => (
                <button key={s} onClick={() => setSubject(s)}
                  className={`rounded-xl px-3.5 py-2 text-sm font-bold ${subject === s ? `${SUBJECT_COLORS[s].bar} text-white` : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{s}</button>
              ))}
            </div>
            <div className="mt-4 text-xs text-slate-500">
              Bank: Physics {QUESTIONS.filter((q) => q.subject === "Physics").length} · Chemistry {QUESTIONS.filter((q) => q.subject === "Chemistry").length} · Maths {QUESTIONS.filter((q) => q.subject === "Maths").length} questions
            </div>
          </Card>
        </div>

        <PrimaryButton onClick={start} className="!px-6 !py-3 text-base">
          Start {MODES.find((m) => m.id === mode)?.title} ({MODES.find((m) => m.id === mode)?.count} questions)
        </PrimaryButton>
      </div>
    );
  }

  // ---------- Results ----------
  if (submitted && results) {
    return (
      <div className="space-y-5">
        <Card className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Session complete</h2>
              <p className="text-sm text-slate-500">Every wrong answer is now in your weak-topic pool. Re-attempt them tomorrow morning.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <PrimaryButton onClick={() => setPaper(null)}>New drill</PrimaryButton>
              <GhostButton onClick={() => { setPaper(null); setMode("weak"); }}>Repair mistakes</GhostButton>
              <GhostButton onClick={() => go("doubts")}>Still confused? Ask a doubt</GhostButton>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-2xl bg-indigo-50 p-4 text-center"><div className="text-[11px] font-bold uppercase text-indigo-500">Score</div><div className="text-3xl font-extrabold text-indigo-800">{results.score}<span className="text-base text-indigo-400">/{results.max}</span></div></div>
            <div className="rounded-2xl bg-emerald-50 p-4 text-center"><div className="text-[11px] font-bold uppercase text-emerald-600">Correct</div><div className="text-3xl font-extrabold text-emerald-800">{results.correct}</div></div>
            <div className="rounded-2xl bg-red-50 p-4 text-center"><div className="text-[11px] font-bold uppercase text-red-500">Wrong</div><div className="text-3xl font-extrabold text-red-700">{results.wrong}</div></div>
            <div className="rounded-2xl bg-slate-100 p-4 text-center"><div className="text-[11px] font-bold uppercase text-slate-500">Skipped</div><div className="text-3xl font-extrabold text-slate-700">{results.skipped}</div></div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {(Object.keys(results.bySub) as Subject[]).map((s) => {
              const b = results.bySub[s];
              const tot = b.c + b.w + b.s;
              return (
                <div key={s} className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex justify-between text-sm font-bold text-slate-800">{s}<span className="font-semibold text-slate-500">{b.c}/{tot} correct</span></div>
                  <div className="mt-2"><ProgressBar value={tot ? (b.c / tot) * 100 : 0} colorClass={SUBJECT_COLORS[s].bar} /></div>
                  <div className="mt-1 text-xs text-slate-500">{b.w} wrong · {b.s} skipped</div>
                </div>
              );
            })}
          </div>
        </Card>

        <h3 className="text-lg font-bold text-slate-900">Review with solutions</h3>
        <div className="space-y-3">
          {paper.map((q, i) => {
            const given = answers[q.id];
            const ok = given !== undefined && given !== "" && isCorrect(q, given);
            const skippedQ = given === undefined || given === "";
            return (
              <Card key={q.id} className={`p-5 ${ok ? "border-emerald-200" : skippedQ ? "border-slate-200" : "border-red-200"}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-slate-400">Q{i + 1}</span>
                  <Pill className={SUBJECT_COLORS[q.subject].badge}>{q.subject}</Pill>
                  <Pill className="bg-slate-100 text-slate-600">{q.topic}</Pill>
                  <Pill className={q.difficulty === "Hard" ? "bg-red-100 text-red-700" : q.difficulty === "Medium" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}>{q.difficulty}</Pill>
                  <Pill className={ok ? "bg-emerald-600 text-white" : skippedQ ? "bg-slate-200 text-slate-600" : "bg-red-600 text-white"}>{ok ? "+4 correct" : skippedQ ? "Skipped" : q.type === "mcq" ? "−1 wrong" : "Wrong (0)"}</Pill>
                </div>
                <p className="mt-2.5 font-medium text-slate-900">{q.text}</p>
                {q.type === "mcq" && q.options && (
                  <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                    {q.options.map((o, oi) => (
                      <div key={oi} className={`rounded-lg px-3 py-2 text-sm ${oi === q.answer ? "bg-emerald-100 font-bold text-emerald-900" : Number(given) === oi ? "bg-red-100 text-red-800" : "bg-slate-50 text-slate-600"}`}>
                        {String.fromCharCode(65 + oi)}. {o}
                      </div>
                    ))}
                  </div>
                )}
                {q.type === "integer" && (
                  <p className="mt-2 text-sm text-slate-600">Your answer: <b>{given ?? "—"}</b> · Correct answer: <b className="text-emerald-700">{q.answer}</b></p>
                )}
                <p className="mt-2.5 rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-900"><span className="font-bold">Solution:</span> {q.solution}</p>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------- Live paper ----------
  if (!current) return null;
  const answeredCount = Object.values(answers).filter((v) => v !== "").length;
  const isMarked = marked.has(current.id);
  const currentAnswer = answers[current.id] ?? "";

  const goto = (n: number) => {
    const next = Math.max(0, Math.min(paper.length - 1, n));
    setIdx(next);
    const q = paper[next];
    setIntInput(q.type === "integer" ? (answers[q.id] ?? "") : "");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
      <Card className="p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Pill className={SUBJECT_COLORS[current.subject].badge}>{current.subject}</Pill>
            <Pill className="bg-slate-100 text-slate-600">{current.topic}</Pill>
            <Pill className={current.difficulty === "Hard" ? "bg-red-100 text-red-700" : current.difficulty === "Medium" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}>{current.difficulty}</Pill>
            <Pill className="bg-slate-100 text-slate-600">{current.type === "mcq" ? "MCQ · +4/−1" : "Integer · +4/0"}</Pill>
          </div>
          <div className={`rounded-xl px-3.5 py-1.5 text-lg font-extrabold tabular-nums ${secondsLeft < 120 ? "bg-red-100 text-red-700" : "bg-indigo-50 text-indigo-800"}`}>{mm}:{ss}</div>
        </div>

        <ProgressBar value={(answeredCount / paper.length) * 100} />
        <div className="mt-1 text-xs text-slate-500">Question {idx + 1} of {paper.length} · {answeredCount} answered</div>

        <p className="mt-5 text-lg font-semibold leading-relaxed text-slate-900">{current.text}</p>

        {current.type === "mcq" && current.options ? (
          <div className="mt-4 space-y-2.5">
            {current.options.map((o, oi) => {
              const sel = currentAnswer === String(oi);
              return (
                <button key={oi} onClick={() => setAnswer(current.id, String(oi))}
                  className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${sel ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200" : "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"}`}>
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${sel ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}>{String.fromCharCode(65 + oi)}</span>
                  <span className={`text-sm ${sel ? "font-semibold text-slate-900" : "text-slate-700"}`}>{o}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-4">
            <label className="text-sm font-semibold text-slate-700">Your integer answer:</label>
            <input
              value={intInput}
              onChange={(e) => { setIntInput(e.target.value); setAnswer(current.id, e.target.value); }}
              inputMode="decimal"
              placeholder="e.g. 25"
              className="mt-1.5 w-56 rounded-xl border border-slate-300 px-4 py-3 text-lg font-bold outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
            <p className="mt-1.5 text-xs text-slate-500">Decimals allowed. Small tolerance is accepted for values like 0.63. No negative marking on integers.</p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <GhostButton onClick={() => goto(idx - 1)} disabled={idx === 0}>← Previous</GhostButton>
          <div className="flex gap-2">
            <button onClick={() => { const s = new Set(marked); if (s.has(current.id)) s.delete(current.id); else s.add(current.id); setMarked(s); }}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${isMarked ? "bg-amber-500 text-white" : "border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"}`}>
              {isMarked ? "Marked for review" : "Mark for review"}
            </button>
            {currentAnswer !== "" && (
              <button onClick={() => { setAnswer(current.id, ""); setIntInput(""); }} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Clear</button>
            )}
          </div>
          {idx === paper.length - 1 ? (
            <PrimaryButton onClick={() => submit()}>Submit paper</PrimaryButton>
          ) : (
            <PrimaryButton onClick={() => goto(idx + 1)}>Save & next →</PrimaryButton>
          )}
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="p-4">
          <h3 className="text-sm font-bold text-slate-900">Question palette</h3>
          <div className="mt-1 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-500">
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-emerald-500 inline-block" /> Answered</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-amber-500 inline-block" /> Marked</span>
            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-slate-200 inline-block" /> Not answered</span>
          </div>
          <div className="mt-3 grid grid-cols-6 gap-1.5">
            {paper.map((q, i) => {
              const ans = answers[q.id] !== undefined && answers[q.id] !== "";
              const mk = marked.has(q.id);
              return (
                <button key={q.id} onClick={() => goto(i)}
                  className={`rounded-lg py-2 text-xs font-extrabold transition ${i === idx ? "ring-2 ring-indigo-600 ring-offset-1" : ""} ${ans ? "bg-emerald-500 text-white" : mk ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-4 border-t border-slate-100 pt-3">
            <PrimaryButton onClick={() => submit()} className="w-full">Submit paper ({answeredCount}/{paper.length} answered)</PrimaryButton>
            <button onClick={() => { setPaper(null); }} className="mt-2 w-full text-center text-xs font-semibold text-slate-400 hover:text-red-600">Abandon drill</button>
          </div>
        </Card>
        <Card className="border-amber-100 bg-amber-50/70 p-4">
          <h3 className="text-sm font-bold text-amber-900">Mentor tip — 2-pass rule</h3>
          <p className="mt-1 text-xs leading-relaxed text-amber-800">Pass 1: sure-shot questions only. Pass 2: medium ones. Park anything stuck over 90 seconds with "Mark for review" — exactly like the real JEE hall. Integer questions carry no negative marking: always enter your best estimate.</p>
        </Card>
      </div>
    </div>
  );
}
