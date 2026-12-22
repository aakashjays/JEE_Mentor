# Start Here, Student — Can You Do This Much Coding?

**Short answer: YES — but piece by piece, and JEE comes first right now.**

Nobody sits down and writes a full app like this in one go. Not me, not toppers, nobody.
An app like JEE Mentor is just many small pieces joined together. Each piece is easy
enough. The skill is not "genius brain" — the skill is patience: try, get an error,
read the error, fix, try again. That is exactly what you already did with the terminal
and the exe build. Many JEE students have never even opened npm. You have. That puts
you ahead of most kids already.

---

## Rule No. 1 till 22 January 2027: JEE first

- Your exam target is **NIT CSE (JEE Main)** — and IIT CSE needs JEE Advanced after Main.
  Both are excellent. Which college you enter matters less than this: **inside any CSE
  branch, the students who code daily get the best placements.** Coding skill is built
  in college, daily, over years — not needed before the exam.
- Till the exam: **95% JEE, 5% coding (max 20–30 min, only if you feel like it).**
  Coding breaks are fine. Coding guilt is not. Mocks + PYQs + revision = marks.

## If your marks are low right now — read this on bad days

Feeling lost in the "JEE race" and swinging between "I can do JEE" and "I can't" is
normal. Almost every aspirant feels both, sometimes in the same hour. Toppers included.
Their secret is not confidence — it is **showing up on low-confidence days anyway**.

Honest maths of the last 31 days (no fake promises):

- Marks can genuinely move in 31 days, mostly from **accuracy**, not new theory:
  silly mistakes removed (+15–30 marks for most students), high-yield chapters revised,
  attempt order + guessing discipline. That is why this app's Phase 1–2 is formulas,
  NCERT lines and PYQs — not new chapters.
- But be honest with the target ladder: top-NIT CSE needs roughly 165+; strong scores
  of 120–160 open many other NIT branches, IIITs and GFTIs; even 90–120 with a good
  percentile opens real options. **Your job is to reach YOUR highest possible band,
  not someone else's.** A student who jumps 60 → 125 by honest work has won a bigger
  battle than a topper who holds 220.
- Judge days by **process, not mood**: tasks ticked, minutes studied, errors repaired.
  The Auto-Tracker shows this. Marks fluctuate daily; process compounds silently.
- Low-day protocol (also the robot's "Feeling low?" button): water, 2-minute walk,
  tell one trusted person how you feel, then ONE tiny win — one formula card, one easy
  question, one ticked task. Sleep properly. Tomorrow counts too.
- After the result, bigger decisions (drop year, college counselling, coding ramp-up)
  become clear-headed. Till 22 January, the only decision is: **give these 31 days
  honestly and see.** You cannot lose a race you finish — you only lose by quitting
  mid-race on a bad-mood day.

## Your real advantage (and the honest gap)

**Where you are already ahead:**
- You are not scared of terminals, npm, GitHub, exe files. Most students are.
- You think like a product owner: "robot should speak my task", "link lectures",
  "track my work automatically" — that is real software thinking.

**Where "someone better" is better (it's reps, not talent):**
- They have fixed hundreds of errors, so errors don't scare them.
- They know DSA (Data Structures & Algorithms) — the #1 skill companies test in placements.
- They read documentation and error messages instead of panicking.
- They have small finished projects and a GitHub habit.

All four are trainable. None needs a genius IQ. Comparison with them will only waste
your JEE month — measure yourself against last month's you.

## How this app is made (the whole secret)

| Folder / file | What it is | Your words |
|---|---|---|
| `index.html` | The page shell + title | "Website ka dhacha" |
| `src/main.tsx` | Starts the app | Power button |
| `src/App.tsx` | Top menu + which page is open | Menu card |
| `src/views/*.tsx` | One file per page (Dashboard, Quiz, Doubts…) | One page = one file |
| `src/data/*.ts` | Questions, formulas, 31-day plan, lectures | The study material (data) |
| `src/components/Robot3D.tsx` | The 3D robot (Three.js shapes) | Robot drawing code |
| `src/store.ts` | Saves your progress on the PC | Memory / diary |
| `electron/` + `electron-builder.yml` | Turns the website into a Windows `.exe` app | Website → software |

That is all. Pages show data. Data lives in files. Robot is shapes + animation maths.
Electron just opens the website inside its own window. No magic anywhere.

## Your first 5 coding missions (20 min each, safe — you cannot break much)

Do these only when JEE study is done for the day. After each: run `npm run build`
in your terminal. If it errors, screenshot the last lines and ask — that IS learning.

1. **Change the app title.** Open `index.html`, change the `<title>` text to your name
   + "JEE Mentor". Run the app, see your name on the browser tab.
2. **Add your own question.** Open `src/data/questions.ts`, copy any one Physics block,
   change the text/options/answer, give it a new id like `"p31"`. Now your question is
   inside the Practice Arena. You became a question-setter.
3. **Change the robot's colour.** In `src/components/Robot3D.tsx` line ~60, change
   `0x4f46e5` (purple) to any colour code, e.g. `0x059669` (green). Reload — robot is green.
4. **Edit your own plan.** Open `src/data/plan.ts`, find Day 1's lines and change the
   mentor note to your own words. Your plan, your words.
5. **Break it on purpose, then fix it.** Delete one comma somewhere, run `npm run build`,
   read the error line number, put the comma back. Congrats — you just did real debugging,
   the core skill of every "better coder".

## After JEE: your coding roadmap (8 weeks, 1 hour/day)

1. **HTML + CSS** — make one simple page (your study timetable). Free grass: watch, type along.
2. **JavaScript basics** — variables, functions, loops, button clicks changing the page
   (DOM). Rebuild a tiny quiz yourself.
3. **Git + GitHub properly** — commit daily, even 1 line. Your GitHub becomes your proof.
4. **React basics** — components, props, state. Re-read `src/App.tsx` — now it will make sense.
5. **One DSA language (C++ or Java or Python)** — 5 problems/day on LeetCode/CodeChef.
   This is the placement king. Start slow, stay consistent.
6. **One summer project** — rebuild a mini version of this mentor *yourself*. By then
   "this much coding" will feel normal.

## Things nobody tells JEE students (save these)

- **AI tools (Copilot/ChatGPT) are now normal workplace tools.** Companies don't ban them;
  they expect you to use them *and verify the result*. Lesson from the exe episode:
  always check what the AI actually did (`git status`, read the file) — trust, but verify.
- **English + communication** quietly decide half of every interview. Coding gets you
  shortlisted; talking gets you selected.
- **Typing speed, Google search skill, reading error messages** — boring, invisible,
  and worth more than 3 extra languages.
- **College matters, but only as a starting line.** An IIT/NIT tag opens doors; daily
  coding + DSA decides what happens inside.
- **Your branch dream is valid.** NIT CSE via Main, IIT CSE via Advanced — both are
  earned the same way: 31-day plans, mocks, error logs. Use the robot every day.

---

**Your job this month is not to become a coder. It is to become an NIT/IIT CSE student.**
The coding journey starts from this repo, one 20-minute mission at a time — after the exam,
with full energy. I'm with you either way. — Your Robo Mentor (and the human behind it)
