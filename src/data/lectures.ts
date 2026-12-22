import type { Chapter, Question, Subject } from "../types";
import { CHAPTERS } from "./curriculum";
import { QUESTIONS, shuffle } from "./questions";

export function youtubeSearch(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

/**
 * Targeted lecture + PYQ video links for every chapter.
 * These are YouTube *search* URLs so they never go dead and always show the
 * current best one-shot lecture / PYQ marathon for that exact chapter.
 */
export interface ChapterLinks { lectureTitle: string; lectureUrl: string; pyqTitle: string; pyqUrl: string }

const LECTURE_HINT: Record<string, string> = {
  "ph-rot": "Physics Wallah rotational motion one shot JEE",
  "ph-current": "Physics Wallah current electricity one shot JEE Main",
  "ph-electro": "Physics Wallah electrostatics capacitance one shot JEE",
  "ph-mag": "Physics Wallah magnetism EMI AC one shot JEE",
  "ph-optics": "Physics Wallah ray wave optics one shot JEE",
  "ph-modern": "Physics Wallah modern physics one shot JEE Main",
  "ph-thermo": "Physics Wallah thermodynamics one shot JEE",
  "ph-shm": "Physics Wallah SHM waves one shot JEE",
  "ch-coord": "Physics Wallah coordination compounds one shot JEE",
  "ch-goc": "Physics Wallah GOC one shot JEE Main",
  "ch-aldehyde": "Physics Wallah aldehydes ketones one shot JEE",
  "ch-equil": "Physics Wallah chemical equilibrium ionic equilibrium one shot",
  "ch-electro": "Physics Wallah electrochemistry one shot JEE",
  "ch-mole": "Physics Wallah mole concept one shot JEE",
  "ch-bond": "Physics Wallah chemical bonding one shot JEE",
  "ma-int": "Physics Wallah definite integration one shot JEE",
  "ma-matrix": "Physics Wallah matrices determinants one shot JEE",
  "ma-conic": "Physics Wallah parabola ellipse hyperbola one shot JEE",
  "ma-aod": "Physics Wallah application of derivatives one shot JEE",
  "ma-limit": "Physics Wallah limits continuity differentiability one shot",
};

export function getChapterLinks(ch: Chapter): ChapterLinks {
  const base = `${ch.subject} ${ch.name} JEE Main`;
  const hint = LECTURE_HINT[ch.id] ?? `${base} one shot lecture`;
  return {
    lectureTitle: `Watch lecture: ${ch.name}`,
    lectureUrl: youtubeSearch(hint),
    pyqTitle: `PYQ video: ${ch.name}`,
    pyqUrl: youtubeSearch(`${base} previous year questions PYQ marathon`),
  };
}

/** Which chapter each subject block targets on each of the 31 days (aligned with PLAN). */
const DAY_CHAPTER_IDS: Array<[string, string, string]> = [
  ["ph-units", "ch-mole", "ma-limit"],
  ["ph-rot", "ch-bond", "ma-matrix"],
  ["ph-electro", "ch-coord", "ma-pnc"],
  ["ph-mag", "ch-equil", "ma-prob"],
  ["ph-optics", "ch-electro", "ma-int"],
  ["ph-thermo", "ch-kinetics", "ma-aod"],
  ["ph-current", "ch-thermo", "ma-coord"],
  ["ph-grav", "ch-goc", "ma-conic"],
  ["ph-wpe", "ch-aldehyde", "ma-conic"],
  ["ph-rot", "ch-pblock", "ma-coord"],
  ["ph-current", "ch-soln", "ma-vec3d"],
  ["ph-current", "ch-halo", "ma-area"],
  ["ph-mag", "ch-amine", "ma-de"],
  ["ph-optics", "ch-coord", "ma-int"],
  ["ph-electro", "ch-goc", "ma-matrix"],
  ["ph-current", "ch-aldehyde", "ma-int"],
  ["ph-rot", "ch-coord", "ma-conic"],
  ["ph-shm", "ch-bond", "ma-prob"],
  ["ph-thermo", "ch-equil", "ma-aod"],
  ["ph-current", "ch-goc", "ma-int"],
  ["ph-optics", "ch-electro", "ma-matrix"],
  ["ph-modern", "ch-mole", "ma-limit"],
  ["ph-rot", "ch-aldehyde", "ma-coord"],
  ["ph-current", "ch-kinetics", "ma-prob"],
  ["ph-mag", "ch-coord", "ma-conic"],
  ["ph-electro", "ch-thermo", "ma-vec3d"],
  ["ph-modern", "ch-goc", "ma-int"],
  ["ph-units", "ch-pblock", "ma-trig"],
  ["ph-shm", "ch-bond", "ma-matrix"],
  ["ph-current", "ch-biomol", "ma-limit"],
  ["ph-modern", "ch-aldehyde", "ma-quad"],
];

const chapterById = new Map(CHAPTERS.map((c) => [c.id, c]));

export function getDayChapters(day: number): Chapter[] {
  const row = DAY_CHAPTER_IDS[Math.min(31, Math.max(1, day)) - 1];
  return row.map((id) => chapterById.get(id)).filter((c): c is Chapter => !!c);
}

/** Map chapter -> question-bank topic strings (used for one-click same-day PYQs). */
const CHAPTER_TOPICS: Record<string, string[]> = {
  "ph-units": ["Units & Errors"], "ph-kin": ["Kinematics"], "ph-nlm": ["Kinematics"],
  "ph-wpe": ["Work & Energy"], "ph-rot": ["Rotational"], "ph-grav": ["Gravitation"],
  "ph-shm": ["SHM", "Waves"], "ph-fluid": ["Fluids"], "ph-thermo": ["Thermodynamics"],
  "ph-electro": ["Electrostatics", "Capacitance"], "ph-current": ["Current Electricity"],
  "ph-mag": ["Magnetism", "EMI & AC"], "ph-optics": ["Optics"],
  "ph-modern": ["Modern Physics", "Semiconductors"], "ph-em": ["EM Waves" , "Modern Physics"],
  "ch-mole": ["Mole Concept", "Redox & Mole Concept"], "ch-atomic": ["Atomic Structure", "Mole Concept"],
  "ch-periodic": ["Periodic Table"], "ch-bond": ["Chemical Bonding"],
  "ch-goc": ["GOC & Isomerism"], "ch-hydro": ["GOC & Isomerism", "Hydrocarbons"],
  "ch-halo": ["Haloalkanes & Ethers"], "ch-alcohol": ["Alcohols, Phenols, Ethers"],
  "ch-aldehyde": ["Aldehydes & Ketones"], "ch-amine": ["Amines & Biomolecules"],
  "ch-biomol": ["Amines & Biomolecules"], "ch-coord": ["Coordination"],
  "ch-pblock": ["p-Block"], "ch-dblock": ["p-Block", "Periodic Table"],
  "ch-thermo": ["Thermodynamics"], "ch-equil": ["Equilibrium", "Ionic Equilibrium"],
  "ch-redox": ["Redox & Mole Concept"], "ch-kinetics": ["Kinetics"],
  "ch-electro": ["Electrochemistry"], "ch-soln": ["Solutions"],
  "ch-surface": ["States of Matter & Colloids"], "ch-practical": ["Practical Chemistry"],
  "ma-sets": ["Sets"], "ma-trig": ["Trigonometry"], "ma-complex": ["Complex Numbers"],
  "ma-quad": ["Quadratic Equations"], "ma-seq": ["Sequences & Series"],
  "ma-pnc": ["Binomial & P&C"], "ma-matrix": ["Matrices & Determinants"],
  "ma-limit": ["Limits & Continuity"], "ma-aod": ["Applications of Derivatives"],
  "ma-int": ["Indefinite Integration", "Definite Integration"],
  "ma-area": ["Area & Applications"], "ma-de": ["Differential Equations"],
  "ma-coord": ["Straight Lines", "Circles"],
  "ma-conic": ["Parabola, Ellipse, Hyperbola"], "ma-vec3d": ["Vectors & 3D"],
  "ma-prob": ["Probability", "Statistics"],
};

/** Questions matching the given chapters — the "Today's PYQs" pool. */
export function getQuestionsForChapters(chapterIds: string[], count = 20): Question[] {
  const topics = new Set(chapterIds.flatMap((id) => CHAPTER_TOPICS[id] ?? []));
  const subjects = new Set(
    chapterIds.map((id) => CHAPTERS.find((c) => c.id === id)?.subject).filter(Boolean) as Subject[]
  );
  const matched = QUESTIONS.filter((q) => topics.has(q.topic));
  const pool = shuffle(matched);
  if (pool.length >= count) return pool.slice(0, count);
  const rest = shuffle(QUESTIONS.filter((q) => !matched.includes(q) && subjects.has(q.subject)));
  return [...pool, ...rest].slice(0, count);
}

/** Rule-based doubt answer generator (used by the Doubt section + robot). */
export function generateDoubtAnswer(subject: Subject, chapter: Chapter, doubt: string): string {
  const links = getChapterLinks(chapter);
  const q = doubt.trim();
  const steps = [
    `Start here — this is a ${subject} doubt from "${chapter.name}". First, recall the core formula/fact for this chapter (open the Formula Vault card for it and say it aloud once).`,
    `Then follow this 3-step method: (1) write what is given and what is asked, including units/dimensions for Physics or the reaction/condition for Chemistry; (2) pick the ONE formula or trend that connects them — ${chapter.pyqFocus}; (3) solve on rough paper, then verify with a limiting case or option elimination.`,
    `Most students lose marks here not on concept but on a silly step: a sign error, a missed condition in the question, or skipping the second part. Re-read the last line of the question before marking.`,
  ];
  if (/formula|memoris|memorize|forget/i.test(q)) {
    steps.push(`For formula memory: use the Vault spaced-repetition cycle (revise today, then 1 → 3 → 7 days) and connect the formula to one PYQ you solved with it. Memory sticks to solved questions, not to lists.`);
  } else if (/numerical|calculation|solve|how to solve|steps/i.test(q)) {
    steps.push(`For numericals: write the formula first, substitute values with units in one line, and only then calculate. In the exam, if the arithmetic crosses 90 seconds, park it and return in Pass 2.`);
  } else if (/ncert|line|direct/i.test(q)) {
    steps.push(`This looks NCERT-linked — ${chapter.ncert ? "this chapter IS high-NCERT, so revise the highlighted lines/tables after this doubt." : "still check the NCERT exemplar question on this exact point; JEE repeats NCERT-line questions almost every year."}`);
  }
  steps.push(`Revision path: lecture first (${links.lectureUrl}), then 15 PYQs on this chapter in the Practice Arena. Bring this doubt back marked "resolved" only after you re-solve it once without peeking.`);
  return steps.join("\n\n");
}
