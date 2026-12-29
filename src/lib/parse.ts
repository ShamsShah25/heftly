import type { DateOrder, TaskType } from "./types";
import { isISODate, toISO } from "./dates";

export interface DraftTask {
  title: string;
  type: TaskType;
  weight: number;
  due: string | null;
  hours: number;
}
export interface OutlineResult {
  courseName: string;
  requiredAttendance: number | null;
  tasks: DraftTask[];
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MON = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";
const WEEKDAY = "(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\\.?,?\\s+";

const TYPE_WORDS: [TaskType, RegExp][] = [
  ["exam", /\b(exams?|examinations?|mid-?\s?terms?|finals?|tests?|sessionals?|viva)\b/i],
  ["quiz", /\bquiz(zes)?\b/i],
  ["presentation", /\b(presentations?|seminars?|posters?|pitch)\b/i],
  ["project", /\b(projects?|dissertation|thesis|capstone|portfolio)\b/i],
  ["essay", /\b(essays?|papers?|reports?|reviews?|case stud(y|ies)|proposal|reflections?|journals?)\b/i],
  ["lab", /\b(labs?|laboratory|practicals?)\b/i],
  ["assignment", /\b(assignments?|homeworks?|hw|problem sets?|psets?|worksheets?|coursework|tutorials?|exercises?|submissions?)\b/i],
  ["reading", /\b(readings?|chapters?)\b/i],
  ["other", /\b(class participation|participation|attendance|discussion|forum)\b/i],
];

const NOISE = /\b(late|penalt(y|ies)|per day|plagiaris|deducted|deduction|minimum|at least|pass mark|passing|grading scale|office hours?|similarity|extension)\b/i;
const GRADE_SCALE = /^\s*(?:[A-F][+-]?|HD|D|CR|P|N|first|2:1|2:2|third|distinction|merit|pass|fail)\s*[:=(|\t -]+\s*(?:>=?|<|below|above)?\s*\d{1,3}(?:\.\d+)?\s*%?\s*(?:-|–|to|and|\))/i;

export function guessType(s: string): TaskType {
  for (const [t, re] of TYPE_WORDS) if (re.test(s)) return t;
  return "other";
}

/** A starting estimate only. Students can change it on every task. */
export function guessHours(type: TaskType, weight: number): number {
  const base: Record<TaskType, [number, number, number]> = {
    quiz: [0.3, 1, 5], exam: [0.4, 3, 24], essay: [0.4, 2, 24], project: [0.5, 4, 40], assignment: [0.4, 1.5, 16],
    lab: [0.4, 1, 10], presentation: [0.4, 2, 12], reading: [0.3, 1, 6], other: [0.2, 1, 6],
  };
  const [k, lo, hi] = base[type];
  return Math.round(Math.min(hi, Math.max(lo, weight * k)) * 2) / 2;
}

function build(y: number | null, m: number, d: number, today: Date): string | null {
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  if (y !== null && y < 100) y += 2000;
  if (y === null) {
    // No year given: use the closest matching date, looking mostly forward.
    y = today.getFullYear();
    const diff = (new Date(y, m - 1, d).getTime() - today.getTime()) / 86_400_000;
    if (diff < -120) y += 1;
    else if (diff > 300) y -= 1;
  }
  const iso = toISO(new Date(y, m - 1, d));
  return isISODate(iso) && Number(iso.slice(8)) === d ? iso : null;
}

export function findDate(line: string, order: DateOrder, today: Date): { iso: string; text: string } | null {
  let m = line.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
  if (m) {
    const iso = build(+m[1], +m[2], +m[3], today);
    if (iso) return { iso, text: m[0] };
  }
  m = line.match(new RegExp(`(?:${WEEKDAY})?\\b(\\d{1,2})(?:st|nd|rd|th)?(?:\\s+of)?[\\s-]+${MON}(?:,?[\\s-]+(\\d{4}|\\d{2})\\b)?(?![a-z])`, "i"));
  if (m) {
    const iso = build(m[3] ? +m[3] : null, MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, +m[1], today);
    if (iso) return { iso, text: m[0] };
  }
  m = line.match(new RegExp(`(?:${WEEKDAY})?\\b${MON}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!\\s*%)(?:,?\\s+(\\d{4}))?`, "i"));
  if (m) {
    const iso = build(m[3] ? +m[3] : null, MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, +m[2], today);
    if (iso) return { iso, text: m[0] };
  }
  m = line.match(/\b(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}|\d{2}))\b/) ?? line.match(/\b(\d{1,2})\/(\d{1,2})\b(?!\s*%)/);
  if (m) {
    let [d, mo] = order === "dmy" ? [+m[1], +m[2]] : [+m[2], +m[1]];
    if (mo > 12 && d <= 12) [d, mo] = [mo, d];
    const iso = build(m[3] ? +m[3] : null, mo, d, today);
    if (iso) return { iso, text: m[0] };
  }
  return null;
}

function findWeight(line: string): { weight: number; text: string } | null {
  const pct = [...line.matchAll(/(\d{1,3}(?:\.\d+)?)\s*(?:%|percent\b|per cent\b)/gi)].filter((x) => +x[1] > 0 && +x[1] <= 100);
  if (pct.length) return { weight: +pct[pct.length - 1][1], text: pct[pct.length - 1][0] };
  const marks = line.match(/\b(\d{1,3}(?:\.\d+)?)\s*(?:marks?|points?|pts)\b/i);
  if (marks && +marks[1] > 0 && +marks[1] <= 100) return { weight: +marks[1], text: marks[0] };
  return null;
}

function cleanTitle(line: string, remove: (string | undefined)[]): string {
  let t = line;
  for (const r of remove) if (r) t = t.replace(r, " ");
  t = t
    .replace(/\b(due(?: date)?|deadline|submit(?:ted)? by|submission(?: date)?|worth|weight(?:ing|age)?|date)\b\s*:?/gi, " ")
    .replace(/\b(tba|tbc|tbd|to be (?:announced|confirmed|decided))\b/gi, " ")
    .replace(/\b\d{1,2}[:.]\d{2}\s*(?:am|pm)?\b/gi, " ")
    .replace(/\b(?:at|on|by|of (?:the )?(?:final )?grade)\s*(?=$|[,;|)\-–])/gi, " ")
    .replace(/\(\s*[,;]?\s*\)|\[\s*\]/g, " ")
    .replace(/[|\t]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s\-–—•*·:;,.()]+|[\s\-–—•*·:;,.(]+$/g, "");
  t = t.replace(/^week\s+\d+\s*[:\-–]?\s*/i, "").replace(/\s+(?:at|on|by|is|in|and)$/i, "").trim();
  if (t.length > 90) t = t.slice(0, 88).replace(/\s+\S*$/, "") + "…";
  return t && t === t.toUpperCase() && t.length > 6 ? t[0] + t.slice(1).toLowerCase() : t;
}

const key = (t: string) =>
  t.toLowerCase().replace(/\bexamination\b/g, "exam").replace(/\bmid-?\s?term\b/g, "midterm").replace(/[^a-z0-9 ]/g, " ").replace(/\b(the|a|an|exam|submission|due|final report)\b/g, " ").replace(/\s+/g, " ").trim();

export function parseOutline(text: string, order: DateOrder, today: Date): OutlineResult {
  const lines = text.slice(0, 200_000).split(/\r?\n/).map((l) => l.replace(/\u00a0/g, " ").trim()).filter(Boolean);
  const tasks: (DraftTask & { k: string; hasW: boolean })[] = [];
  let requiredAttendance: number | null = null;
  let courseName = "";
  let pending = "";

  for (const line of lines.slice(0, 15)) {
    const labelled = line.match(/^(?:course|module|unit|subject|paper)\s*(?:name|title)?\s*[:\-–]\s*(.{3,80})$/i);
    const coded = line.match(/^[A-Z]{2,5}[\s-]?\d{2,4}[A-Z]?\b.{0,80}$/);
    if (labelled || coded) {
      courseName = (labelled ? labelled[1] : line).trim();
      if (labelled) break;
    }
  }

  for (const line of lines) {
    if (line.length > 240) { pending = ""; continue; }
    if (/\battendance\b/i.test(line) && /\b(required?|requirement|minimum|at least|must|mandatory|below|eligible)\b/i.test(line)) {
      const a = line.match(/(\d{2,3})\s*(?:%|percent|per cent)/i);
      if (a && +a[1] >= 50 && +a[1] <= 100) { requiredAttendance = +a[1]; pending = ""; continue; }
    }
    if (NOISE.test(line) || GRADE_SCALE.test(line) || /^\s*total\b/i.test(line)) { pending = ""; continue; }

    const w = findWeight(line);
    const d = findDate(w ? line.replace(w.text, " ") : line, order, today);
    const type = guessType(line);
    const known = TYPE_WORDS.some(([, re]) => re.test(line));

    if (!w && !d) { pending = known && line.length < 80 ? line : ""; continue; }

    let title = cleanTitle(line, [w?.text, d?.text]);
    let t = type;
    const fromAbove = title.length < 3 && pending !== "";
    if (fromAbove) {
      title = cleanTitle(pending, []);
      t = guessType(pending);
    } else if (!known && !w) { pending = ""; continue; } // A dated line that is not an assessment, such as a holiday.
    if (title.length < 2 || !/[a-z]/i.test(title)) continue;

    const k = key(title) || title.toLowerCase();
    const same = tasks.find((x) => x.k === k && ((!x.hasW && w) || (!x.due && d)));
    if (same) {
      if (w && !same.hasW) { same.weight = w.weight; same.hasW = true; }
      if (d && !same.due) same.due = d.iso;
      same.hours = guessHours(same.type, same.weight);
    } else if (!tasks.some((x) => x.k === k && x.due === (d?.iso ?? x.due) && (!w || x.weight === w.weight))) {
      tasks.push({ title, type: t, weight: w?.weight ?? 0, due: d?.iso ?? null, hours: guessHours(t, w?.weight ?? 0), k, hasW: !!w });
    }
    // Keep the name when only half of the row has been read, so a following cell can complete it.
    pending = (w && d) || (same?.hasW && same.due) ? "" : title;
  }
  return { courseName: courseName.slice(0, 80), requiredAttendance, tasks: tasks.slice(0, 60).map(({ k: _k, hasW: _h, ...t }) => t) };
}
