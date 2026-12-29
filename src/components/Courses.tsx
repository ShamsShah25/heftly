"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { attendanceOutlook, fmt, gradeOutlook } from "@/lib/engine";
import { relativeDue } from "@/lib/dates";
import { buildCalendar } from "@/lib/ics";
import { encodeCourse } from "@/lib/share";
import { cleanState, EMPTY } from "@/lib/validate";
import { download, removeCourse, update, updateCourse, updateTask, useApp, useNow } from "@/lib/store";
import type { Course } from "@/lib/types";
import { COLORS } from "./BlockStack";
import { Loading } from "./Today";

export function outlookText(items: { weight: number; score: number | null }[], target: number): string {
  const g = gradeOutlook(items, target);
  if (g.status === "final") return `Your final grade is ${fmt(g.earned)}%.`;
  if (g.gradedWeight === 0) return `Nothing marked yet. You need an average of ${fmt(target)}% to reach your target.`;
  if (g.status === "secured") return `You have already secured ${fmt(target)}%, with ${fmt(g.earned)}% banked.`;
  if (g.status === "out-of-reach") return `${fmt(target)}% is out of reach now. The best you can still finish with is ${fmt(g.best)}%.`;
  return `You need an average of ${fmt(g.needed as number)}% on the remaining ${fmt(g.remainingWeight)}% to finish with ${fmt(target)}%.`;
}

export function attendanceText(attended: number, held: number, required: number): string {
  if (held === 0) return `No classes recorded yet. The rule is ${fmt(required)}%.`;
  const a = attendanceOutlook(attended, held, required);
  const n = (x: number) => `${x} ${x === 1 ? "class" : "classes"}`;
  if (a.mustAttend === null) return `You are at ${fmt(a.percent)}%. A 100% rule cannot be met after a missed class, so speak to your department.`;
  if (a.mustAttend > 0) return `You are at ${fmt(a.percent)}%, below ${fmt(required)}%. Attend the next ${n(a.mustAttend)} in a row to recover.`;
  if (a.canMiss === 0) return `You are at ${fmt(a.percent)}%. Missing the next class would put you below ${fmt(required)}%.`;
  return `You are at ${fmt(a.percent)}%. You can miss the next ${n(a.canMiss)} and still be at ${fmt(required)}% or above.`;
}

export function Courses() {
  const state = useApp();
  const { now, today } = useNow();
  const file = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");
  if (!state) return <><h1 className="mb-6 text-4xl">Courses</h1><Loading /></>;

  const restore = async (f: File | undefined) => {
    if (!f) return;
    try {
      const raw = JSON.parse(await f.text());
      if (raw?.v !== 1 || !Array.isArray(raw.courses)) throw new Error();
      if (state.courses.length && !state.sample && !confirm("Replace the courses on this device with the ones in this backup?")) return;
      update(() => cleanState(raw));
      setNote("Backup restored.");
    } catch {
      setNote("That file is not a Heftly backup. Choose the .json file you downloaded from this page.");
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Courses</h1>
        <Link href="/app/add" className="btn">Add a course</Link>
      </div>
      {!state.courses.length && <p className="mt-4 max-w-xl text-lg text-soft">No courses on this device yet. Add one from its outline, or restore a backup below.</p>}
      <div className="mt-8 grid gap-10">{state.courses.map((c) => <CourseCard key={c.id} c={c} today={today} />)}</div>

      <section className="mt-14 border-t border-line pt-8">
        <h2 className="text-2xl">Calendar and backup</h2>
        <p className="mt-2 max-w-2xl text-soft">Your data lives only in this browser. Clearing browser data removes it, so keep a backup or use one to move to another device.</p>
        <div className="mt-4 flex flex-wrap gap-4">
          <button className="btn btn-quiet" disabled={!state.courses.some((c) => c.tasks.some((t) => t.due && !t.done))}
            onClick={() => { download("heftly-deadlines.ics", buildCalendar(state.courses, now), "text/calendar"); setNote("Calendar file downloaded. Open it to add your deadlines, with reminders 3 days and 1 day before."); }}>Download calendar file</button>
          <button className="btn btn-quiet" disabled={!state.courses.length} onClick={() => { download(`heftly-backup-${today}.json`, JSON.stringify({ ...state, focus: null }), "application/json"); setNote("Backup downloaded."); }}>Download backup</button>
          <button className="btn btn-quiet" onClick={() => file.current?.click()}>Restore backup</button>
          <input ref={file} type="file" accept=".json,application/json" hidden aria-label="Backup file" onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
        <p role="status" className="mt-3 font-semibold">{note}</p>
        {state.courses.length > 0 && (
          <button className="text-btn !text-bad" onClick={() => confirm("Delete every course, mark and attendance record on this device? This cannot be undone.") && update(() => EMPTY)}>Delete everything on this device</button>
        )}
      </section>
    </>
  );
}

function CourseCard({ c, today }: { c: Course; today: string }) {
  const [msg, setMsg] = useState("");
  const total = c.tasks.reduce((s, t) => s + t.weight, 0);
  const share = async () => {
    try {
      const url = `${location.origin}/app/import#${await encodeCourse(c)}`;
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: `${c.name} on Heftly`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setMsg("Class link copied. It holds the assessments and dates, not your marks or attendance.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setMsg("The link could not be copied. Check that this site may use your clipboard, then try again.");
    }
  };
  const mark = (present: boolean) => updateCourse(c.id, (x) => (x.attendance ? { ...x, attendance: { ...x.attendance, held: x.attendance.held + 1, attended: x.attendance.attended + (present ? 1 : 0) } } : x));

  return (
    <article className="border-t-8 bg-card p-5 sm:p-7" style={{ borderColor: COLORS[c.color].face }}>
      <h2 className="text-3xl">{c.name}</h2>
      <p className="mt-2 max-w-2xl text-lg">{outlookText(c.tasks, c.target)}</p>
      {Math.abs(total - 100) > 0.01 && c.tasks.length > 0 && <p className="mt-1 text-soft">The weights add up to {fmt(total)}%, so some assessments may be missing or entered twice.</p>}

      {c.attendance && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="max-w-2xl">{attendanceText(c.attendance.attended, c.attendance.held, c.attendance.required)} <span className="text-soft">Attended {c.attendance.attended} of {c.attendance.held}.</span></p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button className="btn btn-quiet" onClick={() => mark(true)}>I attended</button>
            <button className="btn btn-quiet" onClick={() => mark(false)}>I missed it</button>
          </div>
        </div>
      )}

      <ul className="mt-5">
        {c.tasks.toSorted((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999")).map((t) => (
          <li key={t.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line py-2">
            <label className="flex min-h-11 flex-1 basis-56 cursor-pointer items-center gap-3">
              <input type="checkbox" className="size-5 shrink-0 accent-[#1a55bd]" checked={t.done} onChange={(e) => updateTask(c.id, t.id, { done: e.target.checked })} />
              <span><span className={t.done ? "text-soft line-through" : "font-semibold"}>{t.title}</span> <span className="block text-sm text-soft">{fmt(t.weight)}%{t.done ? ", finished" : `, ${relativeDue(t.due, today).toLowerCase()}`}{t.minutesSpent > 0 && `, ${fmt(t.minutesSpent / 60)} h studied`}</span></span>
            </label>
            <label className="flex items-center gap-2 text-soft">Mark %
              <input type="number" inputMode="decimal" min={0} max={200} step="any" className="field !w-24" value={t.score ?? ""} aria-label={`Mark for ${t.title}, percent`}
                onChange={(e) => { const v = e.target.value; const n = Number(v); updateTask(c.id, t.id, { score: v === "" || !Number.isFinite(n) ? null : Math.min(200, Math.max(0, n)) }); }} />
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button className="btn btn-quiet" disabled={!c.tasks.length} onClick={share}>Share with classmates</button>
        <Link href={`/app/add?edit=${encodeURIComponent(c.id)}`} className="text-btn inline-flex items-center">Edit course</Link>
        <button className="text-btn !text-bad" onClick={() => confirm(`Delete ${c.name} and its marks from this device?`) && removeCourse(c.id)}>Delete<span className="sr-only"> {c.name}</span></button>
      </div>
      <p role="status" className="mt-2 text-soft">{msg}</p>
    </article>
  );
}
