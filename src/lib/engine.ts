import type { Course, Task } from "./types";
import { daysUntil } from "./dates";

/** Hours a day we assume a student can give to one task. Used only to judge how tight a deadline is. */
const DAILY_HOURS = 2;
const EPS = 1e-9;

export interface Ranked {
  course: Course;
  task: Task;
  hoursLeft: number;
  /** Final-grade percentage points per hour of remaining work, adjusted for credits. */
  value: number;
  /** Share of the time available before the deadline that the task still needs. Over 1 means tight. */
  pressure: number;
  score: number;
}

export function rankTasks(courses: Course[], today: string): Ranked[] {
  const avgCredits = courses.length ? courses.reduce((s, c) => s + c.credits, 0) / courses.length : 1;
  const out: Ranked[] = [];
  for (const course of courses) {
    for (const task of course.tasks) {
      if (task.done || task.score !== null) continue;
      const hoursLeft = Math.max(0.25, task.hours - task.minutesSpent / 60);
      const value = (task.weight * (course.credits / (avgCredits || 1))) / Math.max(0.5, hoursLeft);
      let pressure = 0.05;
      if (task.due) {
        const d = daysUntil(task.due, today);
        pressure = Math.min(1.5, hoursLeft / Math.max(0.5, d * DAILY_HOURS));
        // Last chance: tomorrow's work cannot be picked up later, however small it is.
        if (d === 1) pressure = Math.max(1, pressure);
        if (d <= 0) pressure = 1.5;
      }
      // Unweighted work still counts a little, otherwise it could never surface.
      out.push({ course, task, hoursLeft, value, pressure, score: (value + 0.2) * (0.15 + pressure) });
    }
  }
  return out.sort(
    (a, b) => b.score - a.score || (a.task.due ?? "9999").localeCompare(b.task.due ?? "9999") || a.task.title.localeCompare(b.task.title),
  );
}

export interface PlanStep extends Ranked {
  minutes: number;
}

/** Split the time a student has right now over the highest ranked tasks. */
export function planSession(ranked: Ranked[], minutes: number): PlanStep[] {
  const steps: PlanStep[] = [];
  let left = minutes;
  for (const r of ranked) {
    if (left < 10 || steps.length === 3) break;
    const need = Math.max(10, Math.ceil((r.hoursLeft * 60) / 5) * 5);
    // Long sessions change subject once, unless the first deadline is genuinely tight.
    const cap = steps.length === 0 && minutes >= 90 && r.pressure < 1 ? Math.round((minutes * 0.6) / 5) * 5 : left;
    let m = Math.min(need, cap, left);
    if (left - m < 10) m = left;
    steps.push({ ...r, minutes: m });
    left -= m;
  }
  return steps;
}

export function explain(r: Ranked, today: string): string {
  const { task, course, pressure, hoursLeft } = r;
  const worth = task.weight > 0 ? `It carries ${fmt(task.weight)}% of ${course.name}` : `It has no weight set in ${course.name}`;
  const hrs = hoursLeft < 1 ? `${Math.round(hoursLeft * 60)} minutes` : `${fmt(hoursLeft)} ${fmt(hoursLeft) === "1" ? "hour" : "hours"}`;
  if (!task.due) return `${worth} and needs about ${hrs}. Add a due date when it is announced.`;
  const d = daysUntil(task.due, today);
  if (d < 0) return `${worth} and the date has passed. Check whether late work is still accepted before you spend time on it.`;
  if (d === 0) return `${worth} and it is due today, with about ${hrs} of work left.`;
  if (d === 1) return `${worth} and needs about ${hrs}. It is due tomorrow, so this is your last good chance to work on it.`;
  if (pressure >= 1) return `${worth}, is due in ${d} days and still needs about ${hrs}. That is tight, so it comes first.`;
  return `${worth}, is due in ${d} days and needs about ${hrs}. Weighing marks against time left, it comes first.`;
}

export interface GradeOutlook {
  /** Points of the final grade already banked. */
  earned: number;
  gradedWeight: number;
  remainingWeight: number;
  /** Average needed on what is left to hit the target. null when nothing is left. */
  needed: number | null;
  best: number;
  status: "secured" | "possible" | "out-of-reach" | "final";
}

export function gradeOutlook(items: { weight: number; score: number | null }[], target: number): GradeOutlook {
  const total = items.reduce((s, t) => s + t.weight, 0);
  const graded = items.filter((t) => t.score !== null);
  const gradedWeight = graded.reduce((s, t) => s + t.weight, 0);
  const earned = graded.reduce((s, t) => s + (t.weight * (t.score as number)) / 100, 0);
  // Weights that do not add up to 100 yet mean some assessments are not entered.
  const remainingWeight = Math.max(0, Math.max(100, total) - gradedWeight);
  const best = earned + remainingWeight;
  if (remainingWeight < EPS) {
    return { earned, gradedWeight, remainingWeight: 0, needed: null, best, status: "final" };
  }
  const needed = ((target - earned) / remainingWeight) * 100;
  const status = needed <= EPS ? "secured" : needed > 100 + EPS ? "out-of-reach" : "possible";
  return { earned, gradedWeight, remainingWeight, needed, best, status };
}

export interface AttendanceOutlook {
  percent: number;
  /** Classes in a row that can be missed while staying at or above the requirement. */
  canMiss: number;
  /** Classes in a row to attend to get back to the requirement. null when it cannot be reached. */
  mustAttend: number | null;
}

export function attendanceOutlook(attended: number, held: number, required: number): AttendanceOutlook {
  const r = required / 100;
  const percent = held > 0 ? (attended / held) * 100 : 100;
  if (attended + EPS >= r * held) {
    return { percent, canMiss: r <= 0 ? Infinity : Math.max(0, Math.floor(attended / r - held + EPS)), mustAttend: 0 };
  }
  return { percent, canMiss: 0, mustAttend: r >= 1 ? null : Math.ceil((r * held - attended) / (1 - r) - EPS) };
}

export const fmt = (n: number) => new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(n);
