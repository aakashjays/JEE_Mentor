import type { PlanDay } from "../types";
import { DEFAULT_START_ISO, addDaysISO } from "../types";

export const PHASES = [
  { name: "Phase 1 — Formula & NCERT Sweep", range: "Days 1–7", goal: "Revive every high-yield formula and NCERT line. No new deep theory — speed of recall is the goal." },
  { name: "Phase 2 — PYQ Assault + Weak Repair", range: "Days 8–18", goal: "Previous-year questions chapter-wise. Every wrong answer goes to the error log and is re-solved next morning." },
  { name: "Phase 3 — Full Mock War Room", range: "Days 19–26", goal: "One full 3-hour mock daily at exam timing (9 AM–12 PM). Analysis time = mock time. No new chapters." },
  { name: "Phase 4 — Revision Sprint & Taper", range: "Days 27–31", goal: "Formula vault + error log + NCERT only. Sleep protection starts. Arrive fresh on 22 Jan." },
] as const;

type Row = [string, string, string, string, string, string, string, string]; // title, phy, chem, math, pyq, mock, revision, note

const ROWS: Row[] = [
  ["Baseline Launch + Formula Audit","Units/Errors + Kinematics PYQ scan","Mole concept + Periodic trends (NCERT lines)","Limits standard results + Quadratic roots","Diagnostic: 30 mixed PYQs timed (45 min)","Prep only — log baseline in Mocks tab","Formula Vault: mark all 36 cards unmastered","Today finds your true level. Baseline is data, not judgement."],
  ["Rotational + Current Electricity","Moment of inertia table + Kirchhoff laws","Chemical Bonding: hybridisation, VSEPR, MOT bond order","Matrices & Determinants property tricks","Rotational 30 PYQs + Current 30 PYQs","30-min subject sprint (Physics) in Practice tab","Revise: MI table + parallel resistance rules","Rotational and Current together give the most marks per hour in Physics."],
  ["Capacitance + Coordination Chemistry","Gauss law + capacitor combinations & dielectrics","CFT splitting, isomerism, spectrochemical series","Permutation/Combination & Binomial coefficients","Electrostatics 40 PYQs","30-min subject sprint (Chemistry)","Error log review #1 — redo every mistake","Coordination is the highest-ROI Chemistry chapter in the final month."],
  ["Magnetism, EMI & AC Sprint","Lorentz force, Faraday law, LCR resonance","Equilibrium: Le Chatelier, Kp/Kc, pH & buffers (NCERT)","Probability + Statistics (Bayes, mean/variance)","Magnetism/EMI 40 PYQs","30-min subject sprint (Maths)","Formula Vault: Physics row 2 revision","AC resonance PYQs repeat with changed numbers every year."],
  ["Optics + Modern Physics","Lens formula, YDSE, photoelectric eq., Bohr model","Electrochemistry: Nernst, Faraday laws, conductance","Definite integration: King property + substitution","Optics + Modern 50 PYQs","Half mock (45 Q) afternoon","NCERT Chemistry: p-block important lines","Modern Physics is pure formula — highest marks-per-minute in Physics."],
  ["Thermo + SHM/Waves Sweep","Adiabatic relations, Carnot, SHM periods, string waves","Kinetics half-life shortcuts + Thermodynamics ΔG","AOD: maxima-minima + tangents/normals","Thermo + SHM 40 PYQs","30-min subject sprint (Physics)","Weekly recap: update chapter confidence honestly","Sleep by 11 PM tonight. Memory consolidates overnight, not at 2 AM."],
  ["Week-1 Consolidation + Mini Mock","Error-log Physics drills only","Error-log Chemistry drills only","Error-log Maths drills only","Re-attempt all Week-1 wrong questions","FULL MINI-MOCK (45 Q, 90 min) — log score","Formula Vault full sweep (all due cards)","Week 1 ends with proof: compare today's score to Day-1 baseline."],
  ["GOC Mastery Day","Gravitation variations + orbital mechanics PYQs","GOC: inductive, hyperconjugation, carbocation stability","Conics I: Parabola standard forms & latus rectum","Gravitation 25 + GOC 40 PYQs","Chapter test: Chemistry GOC (20 Q)","NCERT: Hydrocarbons reactions chart","Organic Chemistry in last month = named reactions + stability orders. Nothing else."],
  ["Organic Conversions Day","Fluids basics + Elasticity one-liners","Aldehydes/Ketones: Tollens, Aldol, Clemmensen, HVZ","Conics II: Ellipse & Hyperbola eccentricity","Carbonyl compounds 40 PYQs","Chapter test: Aldehydes & Ketones","Redo Day-8 GOC errors in morning slot","Draw conversion charts from memory — active recall beats re-reading."],
  ["Inorganic NCERT Day","Work-Energy theorem PYQ set","p-block + d-block (NCERT lines, KMnO4/K2Cr2O7)","Straight lines & circles: distance, tangents","Inorganic 50 NCERT-based PYQs","Chapter test: Inorganic mix (20 Q)","Practical Chemistry: flame tests + salt analysis","Inorganic is scoring and forgettable — revise it in short daily doses."],
  ["Physical Chemistry Numbers Day","Rotational PYQ ladder (rolling problems)","Solutions: colligative properties + van't Hoff factor","Vectors & 3D: dot/cross, shortest distance","Physical Chem 40 numericals","Chapter test: Physical Chemistry","Formula Vault: Chemistry row 2 revision","Numerical chapters reward formula fluency — drill, don't just read."],
  ["HALO + Alcohol/Phenol Day","Current Electricity: potentiometer & meter bridge","SN1/SN2 orders, oxidation ladder, Williamson ether synthesis","Area under curves: standard regions","Haloalkanes + Alcohols 40 PYQs","Chapter test: Halo + Alcohol (20 Q)","Error log: Organic conversions redo","Write SN1 rate order (3°>2°>1°) and SN2 order (reverse) ten times."],
  ["Amines + Biomolecules Day","Magnetism: Ampere force problems","Amine basicity orders, diazonium conversions, glucose tests","Differential equations: separable + linear form","Amines + Biomolecules 35 PYQs","Chapter test: Amines (15 Q)","NCERT Biomolecules table sweep","Biomolecules is guaranteed 2-3 direct NCERT questions every paper."],
  ["Calculus Double Day","Optics: mirror/lens numerical ladder","Coordination PYQ ladder (CFSE arithmetic)","Differentiation + Integration mixed marathon","Calculus 50 PYQs (the biggest Maths block)","Chapter test: Calculus mix (25 Q)","Formula Vault: Maths row 1 revision","Calculus + Coordination + Rotational = the holy trinity of the last month."],
  ["Weakest-Chapter Repair Day","Your lowest-confidence Physics chapter — full repair","Your lowest-confidence Chemistry chapter — full repair","Your lowest-confidence Maths chapter — full repair","PYQs only from the 3 repaired chapters","Weak-topic drill in Practice tab","Update confidence levels with evidence (drill scores)","You do not rise to your strengths in exams. You fall to your repair work."],
  ["PYQ Paper Simulation I","Previous shift paper — Physics section timed","Previous shift paper — Chemistry section timed","Previous shift paper — Maths section timed","One full previous-year paper (180 min)","FULL MOCK — log all three subjects","Analyse every wrong answer tonight — no exceptions","Sit at 9 AM like the real exam. Train your body clock, not just your brain."],
  ["PYQ Paper Simulation II","Previous shift paper — Physics section timed","Previous shift paper — Chemistry section timed","Previous shift paper — Maths section timed","Second previous-year paper (180 min)","FULL MOCK — log + compare vs yesterday","Error log deep-dive (30 min, mandatory)","Two full papers in two days builds exam stamina. Expect today's score to jump."],
  ["Consolidation Before Mock Phase","All weak Physics PYQs from error log","All weak Chemistry PYQs from error log","All weak Maths PYQs from error log","Error-log: 100% re-attempt target","Half mock (45 Q) revision check","Formula Vault: every card due today","Tomorrow the mock war room begins. Enter with a clean error log."],
  ["MOCK WAR ROOM — Full Mock 1","Full paper 9 AM–12 PM (75 Q)","Full paper 9 AM–12 PM (75 Q)","Full paper 9 AM–12 PM (75 Q)","Analysis: topic-wise accuracy sheet","FULL MOCK #1 — log score","Revise formulas behind every mistake","Attempt order strategy: start with your strongest subject, park tough questions."],
  ["Mock Analysis + Repair Day","Repair Mock-1 Physics weak topics","Repair Mock-1 Chemistry weak topics","Repair Mock-1 Maths weak topics","Re-solve Mock-1 unsolved questions","Weak-topic drill (Mock-1 errors)","NCERT sweep: Inorganic + Biomolecules","Analysis day is worth as much as the mock itself. Never skip it."],
  ["MOCK WAR ROOM — Full Mock 2","Full paper 9 AM–12 PM (75 Q)","Full paper 9 AM–12 PM (75 Q)","Full paper 9 AM–12 PM (75 Q)","Analysis: compare attempt count vs Mock 1","FULL MOCK #2 — log score","Formula Vault due cards only","Watch attempts/minute, not just score. Speed is the Phase-3 KPI."],
  ["Mock Analysis + Speed Drills","Physics speed set: 25 Q in 30 min","Chemistry speed set: 25 Q in 30 min","Maths speed set: 25 Q in 30 min","Mixed PYQ speed ladder","Rapid-fire drill (Easy bank)","Error log: silly mistakes list — write causes","Silly mistakes (sign, units, copy errors) cost more than hard questions. List yours."],
  ["MOCK WAR ROOM — Full Mock 3","Full paper 9 AM–12 PM (75 Q)","Full paper 9 AM–12 PM (75 Q)","Full paper 9 AM–12 PM (75 Q)","Analysis: subject-wise time audit","FULL MOCK #3 — log score","Revise: your personal formula shortlist","If a subject is dragging the total, switch attempt order tomorrow."],
  ["Mock Analysis + Strategy Day","Finalise Physics attempt order","Finalise Chemistry attempt order","Finalise Maths attempt order","Previous paper target-pace rehearsal","Half mock at exam pace","Sleep hygiene check: 7-8 hrs locked","Decide your 3-hour battle plan today: order, skip rule, guessing rule."],
  ["MOCK WAR ROOM — Full Mock 4","Full paper 9 AM–12 PM (75 Q)","Full paper 9 AM–12 PM (75 Q)","Full paper 9 AM–12 PM (75 Q)","Analysis: trend vs Mocks 1-3","FULL MOCK #4 — log score","Error log: only repeated mistakes remain","Four mocks in, your score should be stabilising. Trust the trend in Mocks tab."],
  ["Mock Analysis + Light Repair","Light repair: repeated-error topics only","Light repair: repeated-error topics only","Light repair: repeated-error topics only","Targeted 30 PYQs from repeated errors","Weak-topic drill","Early night — protect sleep from today","From today, sleep is a subject. Treat it like one."],
  ["REVISION SPRINT — Formula Lockdown","Formula Vault: Physics all cards","Formula Vault: Chemistry all cards","Formula Vault: Maths all cards","No new PYQs above Easy/Medium","Rapid-fire Easy drill only","Write your Top-20 personal formulas from memory","Revision sprint rule: recall first, peek second. Cover the answer, say it aloud."],
  ["REVISION SPRINT — NCERT Lockdown","Physics: SI units, tables, experimental basics","Chemistry NCERT: every highlighted line scan","Maths: standard results & identities sheet","NCERT exemplar questions (selective)","Light half-mock (optional, untimed)","Exam kit preparation: admit card, ID, photo checks","Check your exam-day kit today, not tomorrow morning at 7 AM."],
  ["REVISION SPRINT — Error Log Finale","Re-solve every remaining Physics error","Re-solve every remaining Chemistry error","Re-solve every remaining Maths error","Error log must hit zero","No mock today — confidence protects marks","Formula Vault: final sweep","An empty error log is worth more than one more mock-eve panic paper."],
  ["REVISION SPRINT — Taper Day","Formula flashcards only (60 min cap)","NCERT tables only (60 min cap)","Identities & standard limits (60 min cap)","Light revision max 3 hours total","No timed test today","Early dinner, screens off by 9 PM","Taper like an athlete before race day: sharp, rested, calm."],
  ["EXAM EVE — Light Touch + Rest","Skim formula shortlist once","Skim NCERT reaction chart once","Skim standard results once","No new questions after 4 PM","Visualise tomorrow: reaching centre, first question plan","Pack bag: admit card, ID, transparent bottle per instructions","Tomorrow 22 Jan, 9 AM: you have done the work. Walk in calm, attempt in order."],
];

function phaseFor(day: number): string {
  if (day <= 7) return PHASES[0].name;
  if (day <= 18) return PHASES[1].name;
  if (day <= 26) return PHASES[2].name;
  return PHASES[3].name;
}

export const PLAN: PlanDay[] = ROWS.map((r, i) => {
  const day = i + 1;
  return {
    day,
    dateISO: addDaysISO(DEFAULT_START_ISO, i),
    phase: phaseFor(day),
    title: r[0], physics: r[1], chemistry: r[2], maths: r[3],
    pyqTarget: r[4], mock: r[5], revision: r[6], mentorNote: r[7],
  };
});

export const DAY_TASKS = (d: PlanDay): Array<{ id: string; label: string; subject: "Physics" | "Chemistry" | "Maths" | "Mock" | "Revision"; minutes: number }> => [
  { id: `d${d.day}-ph`, label: `Physics: ${d.physics}`, subject: "Physics", minutes: 90 },
  { id: `d${d.day}-ch`, label: `Chemistry: ${d.chemistry}`, subject: "Chemistry", minutes: 90 },
  { id: `d${d.day}-ma`, label: `Maths: ${d.maths}`, subject: "Maths", minutes: 90 },
  { id: `d${d.day}-pyq`, label: `PYQ target: ${d.pyqTarget}`, subject: "Revision", minutes: 60 },
  { id: `d${d.day}-mock`, label: d.mock, subject: "Mock", minutes: d.mock.includes("FULL") ? 180 : 45 },
  { id: `d${d.day}-rev`, label: `Revision: ${d.revision}`, subject: "Revision", minutes: 45 },
];
