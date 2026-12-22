export const CUTTOFF_ROWS: Array<{ institute: string; tier: string; scClosingRankApprox: string; indicativeScore: string; note: string }> = [
  { institute: "NIT Trichy — B.Tech CSE", tier: "Top NIT", scClosingRankApprox: "≈ 1,500 – 2,800", indicativeScore: "185 – 210", note: "Among the toughest SC CSE seats. Home-state quota closes higher (easier) than All-India quota." },
  { institute: "NIT Rourkela — B.Tech CSE", tier: "Top NIT", scClosingRankApprox: "≈ 2,500 – 4,200", indicativeScore: "175 – 200", note: "Consistently top-3 NIT for placements. Strong target for SC candidates." },
  { institute: "NIT Warangal — B.Tech CSE", tier: "Top NIT", scClosingRankApprox: "≈ 2,800 – 4,800", indicativeScore: "170 – 195", note: "High competition; IT/ECE in the same institute are realistic fallbacks at slightly lower scores." },
  { institute: "NIT Surathkal — B.Tech CSE", tier: "Top NIT", scClosingRankApprox: "≈ 3,000 – 5,200", indicativeScore: "168 – 192", note: "Strong CS placements in Bengaluru corridor. Treat 175+ as the working target." },
  { institute: "NIT Calicut / Allahabad / Jaipur — CSE", tier: "Strong NIT", scClosingRankApprox: "≈ 5,000 – 9,000", indicativeScore: "155 – 180", note: "Excellent ROI seats. CSE here routinely beats circuital branches elsewhere." },
  { institute: "Other NITs (Bhopal, Patna, Durgapur, Hamirpur, etc.) — CSE", tier: "NIT CSE", scClosingRankApprox: "≈ 9,000 – 22,000", indicativeScore: "130 – 160", note: "Home-state quota can open CSE at much lower ranks — always check CSAB/JoSAA state-quota tables." },
];

export const EXAM_DAY_CHECKLIST = [
  "Admit card printed (colour, clear photo) + valid photo ID (Aadhaar/Passport)",
  "Passport-size photographs (same as application) — keep 2 extra",
  "Transparent water bottle as per NTA instructions for your shift",
  "Reach centre 60 minutes early — frisking, biometrics and seating take time",
  "Sleep 7-8 hours the night before; eat light, familiar food",
  "Attempt order decided in advance: strongest subject first, then second, then third",
  "2-pass rule: first pass = sure-shot questions only; second pass = medium; calculations last",
  "Skipping rule: if stuck >90 seconds on MCQ, mark for review and move — time is marks",
  "Guessing: educated elimination only. Blind guessing in -1 marking usually loses marks",
  "Last 10 minutes: re-check integer/numerical answers carefully (no negative options to fall back on)",
];

export const COUNSELLING_STEPS = [
  { step: "1. JEE Main result & percentile", detail: "NTA releases subject-wise and overall percentiles. Your overall percentile decides eligibility (top 2.5 lakh for JEE Advanced aside, NIT admission uses Main percentile + category rank)." },
  { step: "2. JoSAA registration & choices", detail: "Register on JoSAA portal, pay fees, fill choices carefully. SC category candidates get reservation as per Government of India norms. Fill ALL institutes you would accept — do not leave blanks out of fear." },
  { step: "3. Seat allocation rounds", detail: "6-7 rounds: mock allocation, then rounds 1-6. You may freeze/float/slide per rules. Home-state quota seats (in your state NIT) close at lower ranks — use them strategically." },
  { step: "4. CSAB special rounds", detail: "After JoSAA, CSAB runs special rounds for vacant NIT/IIIT/GFTI seats. Many SC candidates upgrade here. Keep documents ready and keep checking." },
  { step: "5. Documents for SC admission", detail: "Caste certificate (state-issued, valid format), Class 10/12 marksheets, transfer certificate, ID proof, photographs, JEE admit card & rank card. Carry originals + 2 photocopy sets to reporting." },
  { step: "6. Institute reporting", detail: "Final allotment → report to institute with fees and documents → physical verification → confirmation. Missed reporting = seat cancelled. Track dates religiously." },
];

export interface MentorReply { keywords: string[]; answer: string }

export const MENTOR_KB: MentorReply[] = [
  { keywords: ["cutoff", "cut off", "nit cse", "sc category", "how much score", "target score", "seat"],
    answer: "For an SC-category student, a realistic NIT CSE target band is 165–195 marks (roughly 98.7–99.3 percentile) for strong/top NITs, and 130–160 for other NIT CSE seats — home-state quota often closes much easier. Open the 'Mocks & Target' tab: the table there shows institute-wise indicative SC closing ranks, and the calculator shows your readiness at any score. Treat these as working targets, not guarantees — closing ranks move every year with paper difficulty." },
  { keywords: ["today", "day plan", "what should i do", "schedule", "timetable"],
    answer: "Today's mission is on your Dashboard and in the 31-Day Plan tab for your current day. Structure every day the same way: 90 min per subject (Physics/Chemistry/Maths blocks), 60 min PYQs, the day's mock/drill slot, and 45 min revision. Check off tasks as you finish — consistency over 31 days beats one heroic 14-hour day." },
  { keywords: ["physics", "formula physics", "rotational", "current electricity"],
    answer: "Physics in 31 days = formula fluency + PYQ pattern. Highest-yield blocks: Rotational (moment of inertia table), Current Electricity (Kirchhoff), Electrostatics/Capacitance, Magnetism+EMI+AC, Optics, and Modern Physics. Pure formula chapters (Modern, EM waves) are free marks — memorise them first this week using the Formula Vault, then drill PYQs. Always write units in numericals; a missing unit conversion is the #1 silly-mistake cause." },
  { keywords: ["organic", "chemistry organic", "goc", "aldehyde", "named reaction"],
    answer: "Organic Chemistry in the final month is a marks factory if you revise reactions, not theory. Daily method: (1) memorise stability orders — carbocation 3°>2°>1°, SN1 same order, SN2 reversed; (2) write conversion charts from memory (alcohol→aldehyde→acid→ester→amide chains); (3) master the name-reaction table in the Formula Vault (Tollens, Aldol, Clemmensen). Re-attempt every wrong organic PYQ the next morning — organic errors repeat until you kill them." },
  { keywords: ["inorganic", "p-block", "d-block", "ncert chemistry", "coordination"],
    answer: "Inorganic + Coordination is pure NCERT memory work. Strategy: 30 minutes daily, never zero. Coordination Compounds alone gives 3-4 questions — drill crystal-field splitting arithmetic (t2g −0.4Δ₀, eg +0.6Δ₀) until it is automatic. For p/d-block, revise NCERT highlighted lines and the fact tables (oxides, oxoacids, KMnO₄/K₂Cr₂O₇ reactions). Inorganic is forgettable — spaced daily revision is exactly what the Formula Vault due-queue is for." },
  { keywords: ["maths", "calculus", "integration", "algebra", "formula maths"],
    answer: "Maths is won in Calculus + Algebra + Coordinate Geometry. Highest ROI: Definite Integration (King property), AOD maxima-minima, Matrices/Determinants property tricks, Conics standard forms, Vectors/3D dot-cross checks, and Probability (Bayes). For every chapter: 10 standard results from the Formula Vault first, then PYQs. In the exam, Maths last unless it is your strength — protect Physics/Chemistry attempts first." },
  { keywords: ["mock", "test", "paper", "score not", "low score", "improve score"],
    answer: "Mocks only work if analysis time equals test time. After every mock: (1) list every wrong answer with its cause — concept gap, silly mistake, or time pressure; (2) re-solve unsolved questions the same evening; (3) log the score in the Mocks tab so we can see your trend line. From Day 19 the plan schedules one full mock daily at 9 AM sharp. If your mock score is stuck, the Dashboard insight card will show your weakest subject — attack that first, not everything at once." },
  { keywords: ["31 days", "31-day", "remaining days", "plan", "strategy", "last month", "revision strategy"],
    answer: "Your 31 days are split into 4 phases. Phase 1 (Days 1-7): formula + NCERT sweep. Phase 2 (Days 8-18): chapter-wise PYQs + weak repair. Phase 3 (Days 19-26): one full 3-hour mock daily at exam timing plus analysis. Phase 4 (Days 27-31): revision sprint and taper — formulas, error log, NCERT only, sleep protected. The full day-by-day plan with dates is in the '31-Day Plan' tab. Do not add new chapters after Day 18 — depth beats breadth now." },
  { keywords: ["sleep", "health", "tired", "stress", "anxious", "nervous", "motivation", "burnout"],
    answer: "Sleep is a subject in the last 31 days — memory from today's study consolidates tonight, not at your desk. Target 7-8 hours, fixed wake time, and the same 9 AM test timing from Day 19 so your body clock peaks during the real paper. If anxiety spikes: shrink the task. 'Revise one formula card', not 'finish Chemistry'. Visible small completions (tick the plan) calm the mind better than pep talks. Eat light, walk 20 minutes, screens off 30 minutes before bed." },
  { keywords: ["exam day", "22 january", "22nd january", "before exam", "last day", "exam eve"],
    answer: "Exam eve (Day 31): skim formulas once, early dinner, pack the kit (admit card, ID, photos, transparent bottle), screens off by 9 PM. Exam day 22 Jan, 9 AM: reach centre 60 minutes early. Battle plan: strongest subject first, 2-pass rule (sure-shot questions first pass), park anything stuck over 90 seconds, educated guesses only. The full checklist is in the Mocks & Target tab. You have done the work — walk in calm." },
  { keywords: ["formula", "memorise", "memorize", "forget", "revision"],
    answer: "Forgetting is normal — the cure is spaced recall, not re-reading. Open the Formula Vault: every card has a revision stage (1 day → 3 days → 7 days → mastered). Cards due today appear first. Method: cover the formula, say it aloud, then check. 15 minutes of vault revision daily beats re-reading a fat formula book at 2 AM on Day 30." },
  { keywords: ["pyq", "previous year", "ncert", "books", "material"],
    answer: "PYQs are your textbook for these 31 days. Priority order: (1) last 5 years' JEE Main papers chapter-wise; (2) NCERT for Chemistry (inorganic, biomolecules, practical) line-by-line; (3) your own error log. Books: HCV Concepts of Physics Vol. 1-2 (theory gaps only), NCERT for Chem, and any standard PYQ compilation for Maths. Do not buy new books now — depth on material you already own." },
  { keywords: ["time management", "speed", "slow", "attempt order", "guessing", "negative marking"],
    answer: "Time plan for 180 minutes / 75 questions: budget roughly 55-60 minutes per subject, rebalanced to your strength. Two-pass method: Pass 1 (about 60% of time) — only questions you can solve confidently in under a minute. Pass 2 — medium questions. Pass 3 — remaining time on parked questions. Skip rule: stuck over 90 seconds = mark and move. Guessing: only after eliminating 2 options; blind guessing under −1 marking is a net loss over a full paper." },
  { keywords: ["weak", "backlog", "chapter", "starting from zero", "beginner", "basic"],
    answer: "Weak is fixable in 31 days if you shrink the target. Pick your 3 weakest HIGH-YIELD chapters (weightage dots in the Chapter Tracker), go through the Formula Vault cards for them, then solve only Easy/Medium PYQs for 2 days each. Do not try to 'finish the syllabus' — finish the scoring chapters. Mark honest confidence (0-3) in the tracker; the mentor insight on your Dashboard uses it to prioritise." },
  { keywords: ["hello", "hi", "hey", "namaste"],
    answer: "Hello! I am your JEE Mentor for the 31-day sprint to JEE Main 2027 (starting 22 January 2027). Your goal: SC category to NIT CSE level marks. Ask me about today's plan, subject strategy (Physics, Chemistry, Maths), mocks, formulas, or the NIT CSE target score. You can also tap a quick prompt below. Shall we start with today's mission on the Dashboard?" },
];

export function mentorReply(query: string, fallbackContext: string): string {
  const q = query.toLowerCase();
  for (const item of MENTOR_KB) {
    if (item.keywords.some((k) => q.includes(k))) return item.answer;
  }
  return `Good question. ${fallbackContext} A practical way to handle this: break it into today's 90-minute subject block, solve PYQs on it, and log every mistake in your error log. If you tell me a subject or chapter name (for example "Physics rotational" or "Organic Chemistry"), I can give you a sharper, chapter-specific strategy.`;
}
