import { useEffect, useMemo, useRef, useState } from "react";
import type { AppState, ActivityKind, Subject } from "../types";
import { currentPlanDay, mockScore, todayISO } from "../types";
import { PLAN } from "../data/plan";
import { FORMULAS } from "../data/curriculum";
import { getDayChapters, getChapterLinks } from "../data/lectures";
import Robot3D, { type RobotEmotion } from "./Robot3D";
import { Pill } from "./ui";

export interface RobotMood { emotion: RobotEmotion; text: string; nonce: number }

interface Props {
  state: AppState;
  mood: RobotMood;
  onTodayPYQs: () => void;
  onOpenDoubts: () => void;
  onOpenMentor: () => void;
  recordActivity: (kind: ActivityKind, label: string, subject?: Subject) => void;
}

export default function RobotMentor({ state, mood, onTodayPYQs, onOpenDoubts, onOpenMentor, recordActivity }: Props) {
  const planDay = currentPlanDay(state);
  const day = PLAN[planDay - 1];
  const chapters = getDayChapters(planDay);
  const [speaking, setSpeaking] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [bubble, setBubble] = useState("");
  const [lowMode, setLowMode] = useState(false);
  const spokeOnce = useRef(false);

  const dueFormulas = useMemo(() => {
    const today = todayISO();
    return FORMULAS.filter((f) => {
      const last = state.formulaMastery[f.id];
      if (!last) return true;
      const gaps = [1, 3, 7, 14];
      const stage = state.formulaStage[f.id] ?? 0;
      const due = new Date(last + "T00:00:00").getTime() + gaps[Math.min(stage, 3)] * 86400000;
      return todayISO() === today && Date.now() >= due;
    }).length;
  }, [state.formulaMastery, state.formulaStage]);

  const openDoubts = state.doubts.filter((d) => d.status === "open").length;
  const latestMock = state.mocks.length ? mockScore(state.mocks[state.mocks.length - 1]).total : null;

  const defaultBubble = `Namaste${state.studentName ? `, ${state.studentName}` : ""}! I am Robo Mentor, your 3D robot guide for the next ${31 - planDay + 1} days — goal: ${state.targetGoal || "NIT CSE"}. Today is Day ${planDay}: ${day.title}. Start with the lecture for each subject, then hit PYQs. Add doubts anytime — I am tracking everything.`;
  const lowText = `Hey bro, robo here. Feeling low is normal in this race — almost every JEE student feels exactly this, even toppers on their bad days. Your marks today are a starting photo, not your rank card. We don't need a perfect day: just ONE small win now. Drink water, stand up for 2 minutes, then open ONE easy formula card or ONE easy question. Small wins rebuild belief. Tell one trusted person how you feel today, sleep properly tonight, and tomorrow we go again. Day ${planDay} of 31 counts even if it was heavy.`;
  const speechText = `Namaste! I am Robo Mentor. Today is day ${planDay} of thirty-one. ${day.title}. Your three blocks today are: Physics, ${day.physics}. Chemistry, ${day.chemistry}. Maths, ${day.maths}. The drill slot is: ${day.mock}. ${day.mentorNote} Tap Practice Today's P Y Qs when your lecture is done. Let us crack NIT Computer Science!`;

  // robot reacts to app events (task done, quiz finished, doubts asked...)
  useEffect(() => {
    if (!mood.text) return;
    setBubble(mood.text);
    const t = setTimeout(() => setBubble(""), 7000);
    return () => clearTimeout(t);
  }, [mood.nonce, mood.text]);

  const stopSpeaking = () => {
    try { window.speechSynthesis?.cancel(); } catch { /* noop */ }
    setSpeaking(false);
  };

  const speak = () => {
    if (!voiceOn) { stopSpeaking(); return; }
    const synth = window.speechSynthesis;
    if (!synth) { setBubble("Voice is not supported in this browser — read my briefing below instead."); return; }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(speechText);
    u.rate = 1.0;
    u.pitch = 1.1;
    const voices = synth.getVoices();
    const preferred = voices.find((v) => /en[-_]IN/i.test(v.lang)) ?? voices.find((v) => /^en/i.test(v.lang));
    if (preferred) u.voice = preferred;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.speak(u);
  };

  // speak today's briefing once when the dashboard loads (browsers may require a tap first — the button always works)
  useEffect(() => {
    if (spokeOnce.current) return;
    spokeOnce.current = true;
    if ("speechSynthesis" in window) {
      const t = setTimeout(() => { try { speak(); } catch { /* blocked until interaction */ } }, 600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => stopSpeaking(), []);

  const emotion: RobotEmotion = speaking || lowMode ? "encourage" : mood.emotion;

  return (
    <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 text-white shadow-lg">
      <div className="grid md:grid-cols-[340px_1fr]">
        <div className="relative">
          <Robot3D emotion={emotion} speaking={speaking} height={300} />
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <Pill className="bg-amber-400 text-amber-950">3D ROBOT MENTOR</Pill>
            <Pill className={speaking ? "bg-emerald-500 text-white" : "bg-white/15 text-white"}>{speaking ? "Speaking…" : "Listening"}</Pill>
          </div>
          <div className="absolute bottom-3 left-0 right-0 text-center text-[11px] font-semibold text-indigo-300">
            Move your cursor — my head follows you
          </div>
        </div>

        <div className="p-5 md:p-6">
          <div className="relative rounded-2xl bg-white px-4 py-3.5 text-slate-800 shadow">
            <div className="text-sm font-medium leading-relaxed">{lowMode ? lowText : bubble || defaultBubble}</div>
            <div className="absolute -left-1.5 top-8 h-4 w-4 rotate-45 bg-white max-md:hidden" />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={speaking ? stopSpeaking : speak}
              className="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-amber-950 shadow transition hover:bg-amber-300">
              {speaking ? "Stop speaking" : "Hear today's briefing"}
            </button>
            <button onClick={onTodayPYQs}
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-indigo-800 shadow transition hover:bg-indigo-50">
              Practice today's PYQs
            </button>
            <button onClick={onOpenDoubts}
              className="rounded-xl border border-white/30 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/10">
              Ask a doubt {openDoubts > 0 ? `(${openDoubts} open)` : ""}
            </button>
            <button onClick={() => setLowMode(!lowMode)}
              className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${lowMode ? "bg-rose-400 text-rose-950" : "border border-rose-300/50 text-rose-100 hover:bg-rose-400/10"}`}>
              {lowMode ? "I'm okay now" : "Feeling low?"}
            </button>
            <button onClick={() => setVoiceOn(!voiceOn)}
              className={`rounded-xl px-3 py-2.5 text-xs font-bold transition ${voiceOn ? "bg-emerald-500/20 text-emerald-200" : "bg-white/10 text-slate-300"}`}>
              Voice: {voiceOn ? "ON" : "OFF"}
            </button>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {chapters.map((c) => {
              const links = getChapterLinks(c);
              return (
                <div key={c.id} className="rounded-xl bg-white/10 p-3 backdrop-blur">
                  <div className="text-[10px] font-extrabold uppercase tracking-wide text-indigo-300">{c.subject} lecture</div>
                  <div className="mt-0.5 truncate text-sm font-bold" title={c.name}>{c.name}</div>
                  <a href={links.lectureUrl} target="_blank" rel="noreferrer"
                    onClick={() => recordActivity("lecture", `Opened lecture: ${c.name}`, c.subject)}
                    className="mt-2 inline-block rounded-lg bg-white px-3 py-1.5 text-xs font-extrabold text-indigo-800 hover:bg-indigo-50">
                    Watch lecture
                  </a>
                  <a href={links.pyqUrl} target="_blank" rel="noreferrer"
                    onClick={() => recordActivity("lecture", `Opened PYQ video: ${c.name}`, c.subject)}
                    className="ml-1.5 inline-block rounded-lg border border-white/30 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/10">
                    PYQ video
                  </a>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-indigo-200">
            <span><b className="text-white">{dueFormulas}</b> formulas due today</span>
            <span><b className="text-white">{state.activities.length}</b> tracked actions</span>
            <span><b className="text-white">{state.xp}</b> XP earned</span>
            <span>{latestMock !== null ? <>Latest mock <b className="text-white">{latestMock}/300</b></> : "No mock logged yet"}</span>
            <button onClick={onOpenMentor} className="font-bold text-amber-300 hover:underline">Chat with me in Mentor tab →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
