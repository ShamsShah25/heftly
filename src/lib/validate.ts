import { TASK_TYPES, type AppState, type Course, type Task, type TaskType } from "./types";
import { isISODate } from "./dates";

export const COLOR_COUNT = 6;
export const uid = () => crypto.randomUUID();

const str = (v: unknown, max: number, fallback: string) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : fallback);
export const num = (v: unknown, lo: number, hi: number, fallback: number) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
};
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

/** Everything from storage, a file, a link or a model passes through here before the app uses it. */
export function cleanTask(raw: unknown): Task {
  const t = obj(raw);
  return {
    id: str(t.id, 64, uid()),
    title: str(t.title, 120, "Untitled"),
    type: TASK_TYPES.includes(t.type as TaskType) ? (t.type as TaskType) : "other",
    weight: num(t.weight, 0, 100, 0),
    due: isISODate(t.due) ? t.due : null,
    hours: num(t.hours, 0.25, 200, 2),
    minutesSpent: num(t.minutesSpent, 0, 100_000, 0),
    done: t.done === true,
    score: t.score === null || t.score === undefined ? null : num(t.score, 0, 200, 0),
  };
}

export function cleanCourse(raw: unknown, i = 0): Course {
  const c = obj(raw);
  const a = c.attendance ? obj(c.attendance) : null;
  const held = a ? Math.round(num(a.held, 0, 1000, 0)) : 0;
  return {
    id: str(c.id, 64, uid()),
    name: str(c.name, 80, "Untitled course"),
    color: Math.round(num(c.color, 0, COLOR_COUNT - 1, i % COLOR_COUNT)),
    credits: num(c.credits, 0.5, 60, 3),
    target: num(c.target, 1, 100, 70),
    attendance: a ? { required: num(a.required, 1, 100, 75), held, attended: Math.min(held, Math.round(num(a.attended, 0, 1000, 0))) } : null,
    tasks: (Array.isArray(c.tasks) ? c.tasks : []).slice(0, 100).map(cleanTask),
  };
}

export const EMPTY: AppState = { v: 1, sample: false, courses: [], focus: null };

export function cleanState(raw: unknown): AppState {
  const s = obj(raw);
  const courses = (Array.isArray(s.courses) ? s.courses : []).slice(0, 40).map(cleanCourse);
  const f = s.focus ? obj(s.focus) : null;
  const valid = f && courses.some((c) => c.id === f.courseId && c.tasks.some((t) => t.id === f.taskId)) && typeof f.startedAt === "number";
  return {
    v: 1, sample: s.sample === true, courses,
    focus: valid ? { courseId: f.courseId as string, taskId: f.taskId as string, startedAt: f.startedAt as number, minutes: num(f.minutes, 1, 600, 25) } : null,
  };
}
