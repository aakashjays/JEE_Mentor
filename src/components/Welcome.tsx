import { useState } from "react";
import Robot3D from "./Robot3D";
import { Pill, PrimaryButton } from "./ui";
import { currentPlanDay, EXAM_DATE_ISO } from "../types";
import type { AppState } from "../types";

interface Props {
  state: AppState;
  onFinish: (name: string, goal: string) => void;
  onCloseOnly: () => void;
}

const GOALS = [
  "NIT CSE (SC Category)",
  "IIT CSE via JEE Advanced",
  "Improve my score band first",
  "Just explore the app",
];

const STEPS = [
  { n: "1", title: "See today's plan", text: "Robot tells you today's 3 subject blocks, lectures and PYQ target in one place." },
  { n: "2", title: "Watch → Practise", text: "Tap Watch Lecture for the chapter, then Practice Today's PYQs. Learning + doing, same day." },
  { n: "3", title: "Doubts + Tracker", text: "Stuck? Ask a doubt. Forgot formulas? Vault revisions. Robot tracks everything automatically." },
];

export default function Welcome({ state, onFinish, onCloseOnly }: Props) {
  const [name, setName] = useState(state.studentName || "");
  const [goal, setGoal] = useState(state.targetGoal || GOALS[0]);
  const [speaking, setSpeaking] = useState(false);
  const planDay = currentPlanDay(state);
  const daysLeft = Math.max(0, Math.ceil((new Date(EXAM_DATE_ISO).getTime() - Date.now()) / 86400000));
  const displayName = name.trim() || "friend";

  const speakWelcome = () => {
    const synth = window.speechSynthesis;
    if (!synth || speaking) {
      try { synth?.cancel(); } catch { /* noop */ }
      setSpeaking(false);
      return;
    }
    synth.cancel();
    const text = `Namaste ${displayName}! Welcome to JEE Mentor 2027. I am your 3D robot mentor. We have ${daysLeft} days to JEE Main, starting 22nd January. Your goal: ${goal}. You don't need to do everything today. Just press Start, see today's plan, watch one lecture, and try today's PYQs. I am tracking everything for you. Let's begin!`;
    const u = new SpeechSynthesisUtterance(text);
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

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-900 text-white">
      <div className="mx-auto flex min-h-full max-w-5xl flex-col items-center px-4 py-8">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Pill className="bg-amber-400 text-amber-950">Welcome to JEE Mentor 2027</Pill>
          <Pill className="bg-white/15 text-white">{daysLeft} days to JEE Main · 22 Jan 2027</Pill>
          <Pill className="bg-white/15 text-white">Day {planDay} of your 31-day sprint</Pill>
        </div>

        <div className="mt-2 w-full max-w-sm">
          <Robot3D emotion="happy" speaking={speaking} height={250} />
        </div>

        <div className="relative -mt-2 max-w-2xl rounded-3xl bg-white px-6 py-5 text-center text-slate-800 shadow-2xl">
          <h1 className="text-2xl font-extrabold leading-snug md:text-3xl">
            Namaste{displayName !== "friend" ? `, ${displayName}` : ""}! I'm Robo — your JEE mentor.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 md:text-base">
            You don't need to understand the whole app today. For the next 31 days I'll tell you
            <b className="text-indigo-700"> what to study today</b>, link the <b className="text-indigo-700">lecture</b>,
            give you the <b className="text-indigo-700">PYQs</b>, clear your <b className="text-indigo-700">doubts</b>,
            and <b className="text-indigo-700">track everything</b> automatically. Marks are low today? That's data, not destiny — we'll climb stage by stage.
          </p>
          <button onClick={speakWelcome}
            className={`mt-3 rounded-xl px-4 py-2 text-sm font-extrabold transition ${speaking ? "bg-red-500 text-white" : "bg-amber-400 text-amber-950 hover:bg-amber-300"}`}>
            {speaking ? "Stop robot voice" : "Hear the robot welcome you"}
          </button>
        </div>

        <div className="mt-6 grid w-full max-w-3xl gap-3 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-2xl bg-white/10 p-4 backdrop-blur">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-sm font-extrabold text-amber-950">{s.n}</div>
              <h3 className="mt-2 font-bold">{s.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-indigo-100">{s.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 w-full max-w-xl rounded-3xl bg-white/10 p-5 backdrop-blur">
          <label className="text-xs font-extrabold uppercase tracking-wide text-indigo-200">
            What should Robo call you?
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 30))}
            placeholder="Type your name (optional) — e.g. Aakash"
            className="mt-1.5 w-full rounded-xl border border-white/20 bg-white px-4 py-3 text-base font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 focus:ring-2 focus:ring-amber-300"
          />
          <label className="mt-4 block text-xs font-extrabold uppercase tracking-wide text-indigo-200">
            Your goal (you can change it later in spirit — robot will remind you of this)
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {GOALS.map((g) => (
              <button key={g} onClick={() => setGoal(g)}
                className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${goal === g ? "bg-amber-400 text-amber-950" : "bg-white/15 text-white hover:bg-white/25"}`}>
                {g}
              </button>
            ))}
          </div>
          <PrimaryButton onClick={() => onFinish(name.trim(), goal)} className="mt-5 w-full !py-3.5 text-base">
            Start my 31 days, Robo
          </PrimaryButton>
          <button onClick={onCloseOnly} className="mt-2 w-full text-center text-xs font-semibold text-indigo-200 hover:text-white">
            Skip for now — explore the app first
          </button>
          <p className="mt-2 text-center text-[11px] text-indigo-300">
            Everything saves only on this device. You can reopen this welcome anytime from the top menu.
          </p>
        </div>
      </div>
    </div>
  );
}
