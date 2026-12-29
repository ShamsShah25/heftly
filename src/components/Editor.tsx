"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { aiRead, aiStatus } from "@/lib/ai";
import { fmt } from "@/lib/engine";
import { guessHours, parseOutline, type OutlineResult } from "@/lib/parse";
import { readPdf } from "@/lib/pdf";
import { cleanCourse, COLOR_COUNT, uid } from "@/lib/validate";
import { saveCourse, useApp, useNow } from "@/lib/store";
import { TASK_TYPES, type Course, type DateOrder, type TaskType } from "@/lib/types";
import { COLORS } from "./BlockStack";
import { Loading } from "./Today";

interface Row { id: string; title: string; type: TaskType; weight: string; due: string; hours: string }
interface Form { name: string; credits: string; target: string; required: string; color: number; rows: Row[] }

const row = (r: Partial<Row> = {}): Row => ({ id: uid(), title: "", type: "assignment", weight: "", due: "", hours: "2", ...r });
const blank = (color: number): Form => ({ name: "", credits: "3", target: "70", required: "", color, rows: [row()] });
const fromCourse = (c: Course): Form => ({
  name: c.name, credits: String(c.credits), target: String(c.target), required: c.attendance ? String(c.attendance.required) : "", color: c.color,
  rows: c.tasks.map((t) => ({ id: t.id, title: t.title, type: t.type, weight: t.weight ? String(t.weight) : "", due: t.due ?? "", hours: String(t.hours) })),
});

export function Editor() {
  const state = useApp();
  const id = useSearchParams().get("edit");
  if (!state) return <><h1 className="mb-6 text-4xl">{id ? "Edit course" : "Add a course"}</h1><Loading /></>;
  const existing = state.courses.find((c) => c.id === id);
  return <EditorForm key={existing?.id ?? "new"} existing={existing} nextColor={state.sample ? 0 : state.courses.length % COLOR_COUNT} />;
}

function EditorForm({ existing, nextColor }: { existing?: Course; nextColor: number }) {
  const router = useRouter();
  const { now, today } = useNow();
  const [form, setForm] = useState<Form | null>(existing ? fromCourse(existing) : null);
  const [text, setText] = useState("");
  const [order, setOrder] = useState<DateOrder>(() => (new Intl.DateTimeFormat(undefined).formatToParts(new Date(2027, 0, 31)).find((p) => p.type === "day" || p.type === "month")?.type === "month" ? "mdy" : "dmy"));
  const [ai, setAi] = useState<"ready" | "download" | "none">("none");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { void aiStatus().then(setAi); }, []);

  const show = (r: OutlineResult) => {
    if (!r.tasks.length) {
      setError("No assessments found in that text. Include the part that lists assignments, exams, weights or due dates, or type them in yourself.");
      return;
    }
    setError("");
    setForm({ ...blank(nextColor), name: r.courseName, required: r.requiredAttendance ? String(r.requiredAttendance) : "",
      rows: r.tasks.map((t) => row({ title: t.title, type: t.type, weight: t.weight ? String(t.weight) : "", due: t.due ?? "", hours: String(t.hours) })) });
    setNote(`Found ${r.tasks.length} ${r.tasks.length === 1 ? "assessment" : "assessments"}. Check each one against your outline before saving.`);
    requestAnimationFrame(() => heading.current?.focus());
  };

  const upload = async (f: File | undefined) => {
    if (!f) return;
    setError("");
    if (f.size > 20_000_000) { setError("That file is over 20 MB. Paste the assessment section instead."); return; }
    setBusy("Reading the file on your device");
    try {
      const out = /\.pdf$/i.test(f.name) || f.type === "application/pdf" ? await readPdf(f) : await f.text();
      if (out.trim().length < 20) setError("This PDF has no readable text, which usually means it is a scan. Type the assessments in instead.");
      else setText(out);
    } catch {
      setError("That file could not be opened. If it is password protected, copy its text and paste it here.");
    } finally {
      setBusy("");
    }
  };

  const runAi = async () => {
    setError("");
    setBusy(ai === "download" ? "Your browser is downloading its AI model. This happens once" : "Reading with AI on your device");
    try {
      show(await aiRead(text, today, (p) => p < 100 && setBusy(`Your browser is downloading its AI model: ${p}%`)));
    } catch {
      setError("The AI in your browser could not read this outline. Use Read outline instead.");
    } finally {
      setBusy("");
    }
  };

  if (!form) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-4xl">Add a course</h1>
        <p className="mt-3 text-lg text-soft">Paste the part of your outline or syllabus that lists assessments, weights and dates. It is read on your device and not uploaded.</p>
        <label className="label mt-6" htmlFor="outline">Course outline</label>
        <textarea id="outline" className="field min-h-60" value={text} onChange={(e) => setText(e.target.value)} placeholder={"Assignment 1, 10%, due 5 February\nMidterm exam, 30%, 12 March\nFinal exam, 60%"} />
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <label className="text-btn inline-flex cursor-pointer items-center has-focus-visible:outline-3 has-focus-visible:outline-link">Open a PDF or text file
            <input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" className="sr-only" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          <label className="flex items-center gap-2">03/04 means
            <select className="field !w-auto" value={order} onChange={(e) => setOrder(e.target.value as DateOrder)}><option value="dmy">3 April</option><option value="mdy">March 4</option></select>
          </label>
        </div>
        {error && <p role="alert" className="mt-4 font-semibold text-bad">{error}</p>}
        <p role="status" className="mt-2">{busy && `${busy}…`}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button className="btn" disabled={!text.trim() || !!busy} onClick={() => show(parseOutline(text, order, now))}>Read outline</button>
          {ai !== "none" && <button className="btn btn-quiet" disabled={!text.trim() || !!busy} onClick={runAi}>Read with on-device AI</button>}
          <button className="text-btn" onClick={() => { setForm(blank(nextColor)); setNote(""); }}>Type it in myself</button>
        </div>
        {ai !== "none" && <p className="mt-3 text-sm text-soft">Use AI for outlines written in full paragraphs. It runs in your browser{ai === "download" ? ", which needs to download a large model the first time" : ""}, and it can make mistakes.</p>}
      </div>
    );
  }

  const set = (p: Partial<Form>) => setForm({ ...form, ...p });
  const setRow = (rid: string, p: Partial<Row>) => set({ rows: form.rows.map((r) => (r.id === rid ? { ...r, ...p } : r)) });
  const total = form.rows.reduce((s, r) => s + (Number(r.weight) || 0), 0);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const rows = form.rows.filter((r) => r.title.trim());
    if (!form.name.trim()) { setError("Give the course a name."); document.getElementById("name")?.focus(); return; }
    if (!rows.length) { setError("Add at least one assessment with a name."); return; }
    const old = new Map(existing?.tasks.map((t) => [t.id, t]));
    saveCourse(cleanCourse({
      id: existing?.id, name: form.name, credits: form.credits, target: form.target, color: form.color,
      attendance: form.required ? { attended: 0, held: 0, ...existing?.attendance, required: form.required } : null,
      tasks: rows.map((r) => ({ ...old.get(r.id), id: r.id, title: r.title, type: r.type, weight: r.weight, due: r.due || null, hours: r.hours })),
    }));
    router.push(existing ? "/app/courses" : "/app");
  };

  return (
    <form onSubmit={save} noValidate>
      <h1 ref={heading} tabIndex={-1} className="text-4xl outline-none">{existing ? "Edit course" : note ? "Check what was found" : "Add a course"}</h1>
      {note && <p role="status" className="mt-3 text-lg text-soft">{note}</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-6">
        <div className="sm:col-span-3"><label className="label" htmlFor="name">Course name</label><input id="name" className="field" maxLength={80} value={form.name} onChange={(e) => set({ name: e.target.value })} /></div>
        <div><label className="label" htmlFor="credits">Credits</label><input id="credits" type="number" min={0.5} max={60} step="any" className="field" value={form.credits} onChange={(e) => set({ credits: e.target.value })} /></div>
        <div><label className="label" htmlFor="target">Target %</label><input id="target" type="number" min={1} max={100} step="any" className="field" value={form.target} onChange={(e) => set({ target: e.target.value })} /></div>
        <div><label className="label" htmlFor="req">Attendance %</label><input id="req" type="number" min={1} max={100} className="field" placeholder="None" aria-describedby="req-help" value={form.required} onChange={(e) => set({ required: e.target.value })} /></div>
      </div>
      <p id="req-help" className="mt-2 text-sm text-soft">Leave attendance empty if your course has no minimum.</p>
      <fieldset className="mt-4">
        <legend className="label">Colour</legend>
        <div className="flex gap-2">
          {COLORS.map((c, i) => (
            <label key={c.face} className="size-11 cursor-pointer rounded-md border-4 border-transparent has-checked:border-ink has-focus-visible:outline-3 has-focus-visible:outline-link" style={{ background: c.face }}>
              <input type="radio" name="color" className="sr-only" checked={form.color === i} onChange={() => set({ color: i })} aria-label={["Yellow", "Coral", "Blue", "Green", "Violet", "Pink"][i]} />
            </label>
          ))}
        </div>
      </fieldset>

      <h2 className="mt-9 text-2xl">Assessments</h2>
      <p className={`mt-1 ${total > 100.01 ? "font-semibold text-bad" : "text-soft"}`}>Weights add up to {fmt(total)}%{total > 100.01 ? ". That is over 100%, so check for a duplicate." : total < 99.99 ? ". Most courses total 100%." : "."}</p>
      <ul className="mt-4 grid gap-4">
        {form.rows.map((r, i) => (
          <li key={r.id} className="grid grid-cols-2 gap-3 border-t border-line pt-4 md:grid-cols-[2fr_1.1fr_.7fr_1.2fr_.7fr_auto] md:items-end">
            <div className="max-md:col-span-2"><label className="label" htmlFor={`t${i}`}>Name</label><input id={`t${i}`} className="field" maxLength={120} value={r.title} onChange={(e) => setRow(r.id, { title: e.target.value })} /></div>
            <div><label className="label" htmlFor={`k${i}`}>Type</label><select id={`k${i}`} className="field capitalize" value={r.type} onChange={(e) => { const type = e.target.value as TaskType; setRow(r.id, { type, hours: String(guessHours(type, Number(r.weight) || 0)) }); }}>{TASK_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
            <div><label className="label" htmlFor={`w${i}`}>Weight %</label><input id={`w${i}`} type="number" min={0} max={100} step="any" className="field" value={r.weight} onChange={(e) => setRow(r.id, { weight: e.target.value })} /></div>
            <div><label className="label" htmlFor={`d${i}`}>Due</label><input id={`d${i}`} type="date" className="field" value={r.due} onChange={(e) => setRow(r.id, { due: e.target.value })} /></div>
            <div><label className="label" htmlFor={`h${i}`}>Hours</label><input id={`h${i}`} type="number" min={0.25} max={200} step="any" className="field" value={r.hours} onChange={(e) => setRow(r.id, { hours: e.target.value })} /></div>
            <button type="button" className="text-btn !text-bad max-md:justify-self-start" onClick={() => set({ rows: form.rows.filter((x) => x.id !== r.id) })}>Remove<span className="sr-only"> {r.title || `row ${i + 1}`}</span></button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-soft">Hours are a starting guess at the total work. Change them to what you expect.</p>
      <button type="button" className="btn btn-quiet mt-4" onClick={() => set({ rows: [...form.rows, row()] })}>Add another assessment</button>
      {error && <p role="alert" className="mt-5 font-semibold text-bad">{error}</p>}
      <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-line pt-6">
        <button className="btn">Save course</button>
        <button type="button" className="text-btn" onClick={() => (existing ? router.push("/app/courses") : (setForm(null), setError("")))}>{existing ? "Cancel" : "Back to the outline"}</button>
      </div>
    </form>
  );
}
