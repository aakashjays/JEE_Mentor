# JEE Mentor 2027 — 31-Day Digital Mentor for JEE Main

A full interactive software mentor for a **PCM student** preparing for **JEE Main 2027
(starts 22 January 2027, 9:00 AM)**. The 31-day sprint runs **22 Dec 2026 → 21 Jan 2027**
with the objective of taking an **SC-category student to NIT CSE–level marks**
(a working target of **165–195 / 300**, roughly 98.7–99.3 percentile — indicative, see below).

Everything runs in the browser: no sign-up, no API key. Progress (XP, tasks, mock scores,
drill history, formula revision) is saved automatically in `localStorage`.

## The six mentor modules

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
npm run dev      # development server
npm run build    # single-file production build in dist/
```

Tech: React 19 + TypeScript + Vite + Tailwind CSS 4. No backend required.
