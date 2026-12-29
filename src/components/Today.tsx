"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { en } from "@/messages/en";
import { explain, planSession, rankTasks } from "@/lib/engine";
import { formatDate, relativeDue } from "@/lib/dates";
import { sampleCourses } from "@/lib/sample";
import { EMPTY } from "@/lib/validate";
import { update, updateTask, useApp, useNow } from "@/lib/store";
import type { AppState, FocusSession } from "@/lib/types";
import { BlockStack, COLORS } from "./BlockStack";
import { TimePicker, timeLabel } from "./TimePicker";

const t = en.today;

export function Loading() {
  return <div role="status" className="grid gap-4"><span className="sr-only">Loading your courses</span><div className="h-10 w-64 rounded bg-line" /><div className="h-48 max-w-xl rounded bg-line" /></div>;
}

export function Today() {
  const state = useApp();
  const { today } = useNow();
  const [minutes, setMinutes] = useState(60);
  if (!state) return <><h1 className="mb-6 text-4xl">Today</h1><Loading /></>;

  if (!state.courses.length) {
    return (
      <div className="max-w-xl">
        <h1 className="text-4xl">{t.empty}</h1>
        <p className="mt-3 text-lg text-soft">{t.emptyBody}</p>
        <div className="mt-6 flex flex-wrap gap-4">
          <Link href="/app/add" className="btn">{t.addCourse}</Link>
          <button className="btn btn-quiet" onClick={() => update(() => ({ ...EMPTY, sample: true, courses: sampleCourses(today) }))}>{t.trySample}</button>
        </div>
      </div>
    );
  }

  const ranked = rankTasks(state.courses, today);
  const plan = planSession(ranked, minutes);
  const chosen = new Set(plan.map((p) => p.task.id));
  const rest = ranked.filter((r) => !chosen.has(r.task.id));

  return (
    <>
      <h1 className="text-4xl">{formatDate(today)}</h1>
      {state.sample && (
        <p className="mt-3 flex flex-wrap items-center gap-x-4 rounded-md border border-line bg-card px-4 py-1">
          This is a sample semester. Adding your own course replaces it.
          <button className="text-btn" onClick={() => update(() => EMPTY)}>Remove the sample</button>
        </p>
      )}
      {state.focus && <Focus key={state.focus.startedAt} state={state} focus={state.focus} />}
      {!ranked.length ? (
        <div className="mt-8 max-w-xl">
          <h2 className="text-3xl">{t.clear}</h2>
          <p className="mt-2 text-soft">{t.clearBody}</p>
          <Link href="/app/add" className="btn mt-5">{t.addCourse}</Link>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-x-14 gap-y-10 md:grid-cols-[1.15fr_1fr]">
          <div>
            {!state.focus && (
              <>
                <TimePicker name="time" legend={t.question} value={minutes} onChange={setMinutes} />
                <ol className="mt-7 grid gap-6" aria-label="Your plan">
                  {plan.map((p, i) => (
                    <li key={p.task.id} className="border-s-8 bg-card p-5" style={{ borderColor: COLORS[p.course.color].face }}>
                      <h2 className={i ? "text-2xl" : "text-3xl"}>{p.task.title}</h2>
                      <p className="font-semibold">{timeLabel(p.minutes)} on {p.course.name}</p>
                      <p className="mt-2 text-soft">{i === 0 ? explain(p, today) : `${relativeDue(p.task.due, today)}. Worth ${p.task.weight}% of the course.`}</p>
                      <button className={`btn mt-4 ${i ? "btn-quiet" : ""}`}
                        onClick={() => update((s) => ({ ...s, focus: { courseId: p.course.id, taskId: p.task.id, startedAt: Date.now(), minutes: p.minutes } }))}>
                        Start {timeLabel(p.minutes)}<span className="sr-only"> on {p.task.title}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </>
            )}
            {rest.length > 0 && (
              <section className="mt-10">
                <h2 className="text-2xl">{state.focus ? "After this" : t.waits}</h2>
                <ul className="mt-3">
                  {rest.slice(0, 12).map((r) => (
                    <li key={r.task.id} className="flex flex-wrap justify-between gap-x-4 border-t border-line py-2.5">
                      <span><span className="font-semibold">{r.task.title}</span> <span className="text-soft">{r.course.name}, {r.task.weight}%</span></span>
                      <span className={r.pressure >= 1 && r.task.due ? "font-semibold text-bad" : "text-soft"}>{relativeDue(r.task.due, today)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
          <figure className="md:sticky md:top-6">
            <BlockStack label={`Your ${Math.min(8, ranked.length)} most important tasks, thicker when worth more.`}
              blocks={ranked.slice(0, 8).map((r) => ({ id: r.task.id, title: r.task.title, weight: r.task.weight, color: r.course.color, picked: state.focus ? r.task.id === state.focus.taskId : chosen.has(r.task.id) }))} />
            <figcaption className="mt-2 text-sm text-soft">Thicker blocks are worth more of the course grade.</figcaption>
          </figure>
        </div>
      )}
    </>
  );
}

function Focus({ state, focus }: { state: AppState; focus: FocusSession }) {
  const { now } = useNow(1000);
  const course = state.courses.find((c) => c.id === focus.courseId);
  const task = course?.tasks.find((x) => x.id === focus.taskId);
  const elapsed = Math.max(0, Math.floor((now.getTime() - focus.startedAt) / 1000));
  const left = focus.minutes * 60 - elapsed;
  const clock = `${Math.floor(Math.abs(left) / 60)}:${String(Math.abs(left) % 60).padStart(2, "0")}`;
  // A timer left running overnight should not count as a night of study.
  const forgotten = elapsed > (focus.minutes + 60) * 60;
  const record = forgotten ? focus.minutes : Math.round(elapsed / 60);

  useEffect(() => {
    const before = document.title;
    document.title = left >= 0 ? `${clock} left` : "Time is up";
    return () => { document.title = before; };
  }, [clock, left]);

  if (!course || !task) return null;
  const end = (done: boolean) => {
    updateTask(course.id, task.id, { minutesSpent: task.minutesSpent + record, ...(done ? { done: true } : {}) });
    update((s) => ({ ...s, focus: null }));
  };
  return (
    <section aria-label="Current session" className="mt-8 p-6 text-[#10243e] sm:p-8" style={{ background: COLORS[course.color].face, boxShadow: `0 10px 0 ${COLORS[course.color].side}` }}>
      <h2 className="text-3xl">{task.title}</h2>
      <p className="font-semibold">{course.name}</p>
      <p role="timer" className="my-3 font-display text-7xl font-bold tabular-nums sm:text-8xl">{left < 0 && "+"}{clock}</p>
      <p aria-live="polite" className="max-w-xl">{forgotten ? `This ran well past the plan, so ${focus.minutes} minutes will be recorded.` : left < 0 ? "Time is up. Stop here, or keep going and it will all be recorded." : "You can close this page. The session keeps running."}</p>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button className="btn btn-quiet" onClick={() => end(false)}>{t.stop}</button>
        <button className="btn btn-quiet" onClick={() => end(true)}>{t.finished}</button>
        <button className="min-h-11 font-semibold underline underline-offset-4" onClick={() => update((s) => ({ ...s, focus: null }))}>{t.discard}</button>
      </div>
    </section>
  );
}
