import { useMemo, useState } from "react";
import type { AppState, Subject, ActivityKind } from "../types";
import { Pill, PrimaryButton, Card, SectionTitle } from "../components/ui";
import { CHAPTERS } from "../data/curriculum";
import { generateDoubtAnswer, getChapterLinks } from "../data/lectures";

interface Props {
  state: AppState;
  update: (p: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  recordActivity: (kind: ActivityKind, label: string, subject?: Subject) => void;
  setMood: (emotion: "think" | "happy" | "encourage", text: string) => void;
  addXp: (n: number) => void;
}

export default function Doubts({ state, update, recordActivity, setMood, addXp }: Props) {
  const [subject, setSubject] = useState<Subject>("Physics");
  const [chapterId, setChapterId] = useState(CHAPTERS.find((c) => c.subject === "Physics")!.id);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<"all" | "open" | "resolved">("all");

  const subjectChapters = CHAPTERS.filter((c) => c.subject === subject);
  const openCount = state.doubts.filter((d) => d.status === "open").length;

  const visible = useMemo(
    () => state.doubts.filter((d) => filter === "all" || d.status === filter),
    [state.doubts, filter]
  );

  const pickSubject = (s: Subject) => {
    setSubject(s);
    setChapterId(CHAPTERS.find((c) => c.subject === s)!.id);
  };

  const ask = () => {
    const t = text.trim();
    if (t.length < 8) return;
    const chapter = CHAPTERS.find((c) => c.id === chapterId) ?? subjectChapters[0];
    const answer = generateDoubtAnswer(subject, chapter, t);
    const item = {
      id: `doubt-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      subject,
      chapterId: chapter.id,
      chapterName: chapter.name,
      text: t,
      answer,
      status: "open" as const,
    };
    update((s) => ({ doubts: [item, ...s.doubts] }));
    recordActivity("doubt", `Asked a doubt: ${chapter.name}`, subject);
    addXp(10);
    setMood("think", `Doubt received on ${chapter.name}. I have worked out a step-by-step method below — read it, try the lecture, then re-solve once without peeking. Mark it resolved when you can.`);
    setText("");
  };

  const setStatus = (id: string, status: "open" | "resolved") => {
    update((s) => ({ doubts: s.doubts.map((d) => (d.id === id ? { ...d, status } : d)) }));
    if (status === "resolved") {
      addXp(15);
      setMood("happy", "Excellent — doubt resolved! That is exactly how weak chapters become strong. One more PYQ on it and it is yours forever.");
    }
  };

  const remove = (id: string) => update((s) => ({ doubts: s.doubts.filter((d) => d.id !== id) }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionTitle title="Doubt Section" sub="Stuck on a concept? Tell the robot mentor your subject, chapter and doubt — you get a step-by-step method, the right lecture, and a revision path. Mark it resolved only after re-solving it yourself." />
        <div className="flex gap-2">
          <Pill className="bg-amber-100 text-amber-800">{openCount} open doubts</Pill>
          <Pill className="bg-emerald-100 text-emerald-800">{state.doubts.filter((d) => d.status === "resolved").length} resolved</Pill>
        </div>
      </div>

      <Card className="p-5 md:p-6">
        <h3 className="font-bold text-slate-900">Ask the robot mentor</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-[180px_1fr]">
          <div className="flex gap-2 md:flex-col">
            {(["Physics", "Chemistry", "Maths"] as Subject[]).map((s) => (
              <button key={s} onClick={() => pickSubject(s)}
                className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-bold md:flex-none ${subject === s ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{s}</button>
            ))}
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-400">Chapter</label>
            <select value={chapterId} onChange={(e) => setChapterId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium outline-none focus:border-indigo-500">
              {subjectChapters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <label className="mt-3 block text-xs font-bold uppercase tracking-wide text-slate-400">Your doubt</label>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3}
              placeholder="e.g. I don't understand when to use conservation of mechanical energy vs work-energy theorem in rotational problems…"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200" />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <PrimaryButton onClick={ask} disabled={text.trim().length < 8}>Ask robot mentor (+10 XP)</PrimaryButton>
              <span className="text-xs text-slate-400">Minimum 8 characters — explain what exactly confuses you for a sharper answer.</span>
            </div>
          </div>
        </div>
      </Card>

      <div className="flex gap-2">
        {(["all", "open", "resolved"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize ${filter === f ? "bg-indigo-600 text-white" : "border border-slate-300 bg-white text-slate-600"}`}>{f}</button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.map((d) => {
          const chapter = CHAPTERS.find((c) => c.id === d.chapterId);
          const links = chapter ? getChapterLinks(chapter) : null;
          return (
            <Card key={d.id} className={`p-5 ${d.status === "resolved" ? "border-emerald-200 bg-emerald-50/40" : "border-amber-200"}`}>
              <div className="flex flex-wrap items-center gap-2">
                <Pill className={d.subject === "Physics" ? "bg-violet-100 text-violet-800" : d.subject === "Chemistry" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}>{d.subject}</Pill>
                <Pill className="bg-slate-100 text-slate-600">{d.chapterName}</Pill>
                <Pill className={d.status === "resolved" ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"}>{d.status === "resolved" ? "Resolved" : "Open"}</Pill>
                <span className="text-xs text-slate-400">{d.date}</span>
              </div>
              <p className="mt-2.5 font-semibold text-slate-900">“{d.text}”</p>
              <div className="mt-3 whitespace-pre-line rounded-xl bg-indigo-50 px-4 py-3 text-sm leading-relaxed text-indigo-950">
                <span className="font-extrabold text-indigo-700">Robo Mentor: </span>{d.answer}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {links && (
                  <>
                    <a href={links.lectureUrl} target="_blank" rel="noreferrer"
                      onClick={() => recordActivity("lecture", `Opened lecture: ${d.chapterName}`, d.subject)}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700">Watch chapter lecture</a>
                    <a href={links.pyqUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-indigo-400">PYQ video</a>
                  </>
                )}
                {d.status === "open" ? (
                  <PrimaryButton onClick={() => setStatus(d.id, "resolved")} className="!px-3.5 !py-1.5 text-xs">Mark resolved (+15 XP)</PrimaryButton>
                ) : (
                  <button onClick={() => setStatus(d.id, "open")} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600">Reopen</button>
                )}
                <button onClick={() => remove(d.id)} className="ml-auto text-xs font-bold text-red-500 hover:underline">Delete</button>
              </div>
            </Card>
          );
        })}
        {visible.length === 0 && (
          <Card className="p-10 text-center text-sm text-slate-500">
            No doubts here yet. Ask your first one above — doubts you clear today are marks you don't lose in January.
          </Card>
        )}
      </div>
    </div>
  );
}
