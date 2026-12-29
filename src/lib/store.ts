"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { AppState, Course, Task } from "./types";
import { cleanState, EMPTY } from "./validate";
import { toISO } from "./dates";

const KEY = "heftly:v1";
let state: AppState | null = null;
let storageOk = true;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? cleanState(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) { state = read(); emit(); }
  };
  addEventListener("storage", onStorage);
  return () => { listeners.delete(l); removeEventListener("storage", onStorage); };
}

/** null while the page is still loading on the student's device. */
export const useApp = () => useSyncExternalStore<AppState | null>(subscribe, () => (state ??= read()), () => null);
export const useStorageOk = () => useSyncExternalStore(subscribe, () => storageOk, () => true);

export function update(fn: (s: AppState) => AppState) {
  state = fn(state ?? read());
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    storageOk = true;
  } catch {
    storageOk = false;
  }
  emit();
}

export const updateCourse = (id: string, fn: (c: Course) => Course) =>
  update((s) => ({ ...s, courses: s.courses.map((c) => (c.id === id ? fn(c) : c)) }));

export const updateTask = (courseId: string, taskId: string, patch: Partial<Task>) =>
  updateCourse(courseId, (c) => ({ ...c, tasks: c.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)) }));

/** Adds or replaces a course. Real work always replaces the sample semester. */
export const saveCourse = (course: Course) =>
  update((s) => {
    if (s.courses.some((c) => c.id === course.id)) return { ...s, courses: s.courses.map((c) => (c.id === course.id ? course : c)) };
    return s.sample ? { v: 1, sample: false, courses: [course], focus: null } : { ...s, courses: [...s.courses, course] };
  });

export const removeCourse = (id: string) =>
  update((s) => ({ ...s, courses: s.courses.filter((c) => c.id !== id), focus: s.focus?.courseId === id ? null : s.focus }));

/** Current time, refreshed on an interval and whenever the student returns to the tab. */
export function useNow(ms = 60_000) {
  const [now, set] = useState(() => new Date());
  useEffect(() => {
    const tick = () => set(new Date());
    const id = setInterval(tick, ms);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, [ms]);
  return { now, today: toISO(now) };
}

export function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
