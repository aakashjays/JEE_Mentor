# JEE Mentor 2027 — 31-Day Digital Mentor for JEE Main (with 3D Robot Mentor + Desktop App)

A full interactive software mentor for a **PCM student** preparing for **JEE Main 2027
(starts 22 January 2027, 9:00 AM)**. The 31-day sprint runs **22 Dec 2026 → 21 Jan 2027**
with the objective of taking an **SC-category student to NIT CSE–level marks**
(a working target of **165–195 / 300**, roughly 98.7–99.3 percentile — indicative, see below).

Everything runs in the browser: no sign-up, no API key. Progress (XP, tasks, mock scores,
drill history, formula revision) is saved automatically in `localStorage`.

## The nine mentor modules

1. **Dashboard** — Live countdown to 22 Jan 2027, today's Day-N mission with tick-off tasks
   (20 XP each), subject-readiness bars, formula-due count, a Focus Timer (25/50/90 min)
   that banks study minutes + XP, and a live mentor insight computed from your own data.
2. **31-Day Plan** — Day-by-day timetable in 4 phases:
   - *Phase 1 (Days 1–7):* Formula & NCERT sweep
   - *Phase 2 (Days 8–18):* PYQ assault + weak-chapter repair
   - *Phase 3 (Days 19–26):* Daily full-mock war room (9 AM–12 PM) + analysis
   - *Phase 4 (Days 27–31):* Revision sprint, error-log finale, taper, exam eve

   Plus a **Chapter Confidence Tracker** for all 56 chapters (weightage dots, NCERT tags,
   Not started → Weak → Okay → Strong). A "Start my 31-day trial today" button re-anchors
   the sprint to any start date.
3. **Practice Arena** — 90-question original bank (30 Physics / 30 Chemistry / 30 Maths,
   MCQ + integer types, every question with a worked solution). Modes: Daily Drill,
   Subject Sprint, Rapid Fire, Full Mock Mini (30 Q), and Weak-Topic Repair (auto-pulls your
   mistakes). Real JEE UI: timer, question palette, mark-for-review, +4/−1 (MCQ) and
   +4/0 (integer) scoring, subject-wise result analysis.
4. **Formula Vault** — 36 high-yield formula cards with searchable PYQ tips and
   **spaced repetition** (revise → returns in 1 → 3 → 7 → 14 days; due-today queue first).
5. **Mocks & Target** — Log full mocks (correct/wrong per subject → live 300-mark score),
   SVG score-trend chart with the NIT CSE target line, average/best/latest stats with
   indicative percentile estimates, an interactive **SC → NIT CSE Target Calculator**
   (47 correct + 13 wrong = 175 marks working plan), institute-wise indicative SC closing
   ranks, the JoSAA/CSAB counselling roadmap, and the 22 Jan exam-day checklist.
6. **Mentor Chat** — Rule-based in-app coach that knows your data (day, XP, minutes, mocks,
   weakest chapters). Ask about today's plan, subject strategy, inorganic/organic revision,
   mock stagnation, sleep, attempt order, guessing rules, or the SC→NIT CSE target.
7. **3D Robot Mentor (Dashboard)** — An animated Three.js robot is the mentor: hover-bobbing,
   blinking, head follows your cursor, waves when you finish tasks, tilts its head when you
   ask a doubt. **Press "Hear today's briefing" and the robot speaks today's task aloud**
   (offline browser text-to-speech, with voice ON/OFF). Its speech bubble reacts live to
   task completions, drill results and mock logs.
8. **Doubt Section** — Pick subject + chapter, describe your doubt, and the robot replies with
   a step-by-step method, the chapter's formula focus, and a revision path (lecture → 15 PYQs).
   Doubts are logged Open/Resolved; resolving after re-solving earns XP.
9. **Auto-Tracker (Dashboard)** — Watches everything automatically: task ticks, timer sessions
   (minutes per subject today), lectures opened, drills, formula revisions, chapter-confidence
   changes, mocks and doubts — timestamped in a live activity timeline, with a 7-day study chart.
   Nothing is typed into a register by the student.

### Lectures + PYQs linked to every day
Each day's Physics/Chemistry/Maths block names a **target chapter** with three actions:
**Watch lecture** (targeted YouTube one-shot for that chapter, opens in browser),
**PYQ video** (chapter PYQ marathon), and **Practice PYQs** (20 in-app questions matched to
that chapter). The Dashboard robot carries the same three lecture buttons for *today*, plus a
one-click **"Practice today's PYQs"** that launches the Practice Arena pre-filtered to today's
three chapters.

## Target framing (SC category → NIT CSE)

Indicative recent JoSAA closing ranges used in the app (All-India quota; verify on the
official JoSAA portal — they move yearly with paper difficulty):

| Tier | Indicative score band |
|---|---|
| Top NIT CSE (Trichy / Rourkela / Warangal / Surathkal) | 185–210 |
| Strong NIT CSE (Calicut / Allahabad / Jaipur) | 170–185 |
| Other NIT CSE & home-state quota | 150–170 |

Percentile estimates in-app are a rough normalised mapping for planning only.
This is an independent study aid — not affiliated with NTA, JoSAA or CSAB.

## Run it

```bash
npm install
npm run dev      # development server at http://localhost:5173
npm run build    # single-file production build in dist/
```

## Downloadable PC software (Windows / Mac / Linux desktop app)

The app is packaged with **Electron** (`electron/main.cjs`, `electron-builder.yml`).
On your laptop (needs internet once, for the Electron download):

```bash
npm install
npm run dist:win     # Windows: creates release/JEE-Mentor-2027-…-Setup.exe + Portable.exe
npm run dist:mac     # macOS installer
npm run dist:linux   # Linux AppImage/deb
npm run desktop:dev  # run the desktop window against the dev server (needs `npm run dev` too)
npm run desktop:start# build + launch the desktop app locally
```

The installed app is a normal double-click desktop program: full window, works **offline**
(the robot, drills, vault and tracker need no internet; only lecture/PYQ video buttons open
YouTube in your browser). All progress is stored in the app's private data folder on your PC
— separate from your browser storage — and survives restarts.

> No build tools handy? `npm run build` produces a single `dist/index.html` — double-clicking
> it also runs the whole mentor offline in any modern browser.

Tech: React 19 + TypeScript + Vite + Tailwind CSS 4 + Three.js (3D robot) + Electron.
No backend or API key required. Voice briefing uses the browser's built-in speech synthesis.
