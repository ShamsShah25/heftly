"use client";
import { useState } from "react";
import { fmt } from "@/lib/engine";
import { attendanceText, outlookText } from "./Courses";

const toNum = (s: string) => (s.trim() === "" ? null : Number(s));

export function FinalGrade() {
  const [rows, setRows] = useState([{ id: 1, name: "Coursework", weight: "30", score: "80" }, { id: 2, name: "Midterm", weight: "30", score: "65" }, { id: 3, name: "Final exam", weight: "40", score: "" }]);
  const [target, setTarget] = useState("75");
  const set = (id: number, p: object) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));
  const items = rows.map((r) => ({ weight: toNum(r.weight) ?? 0, score: toNum(r.score) }));
  const total = items.reduce((s, i) => s + i.weight, 0);
  const tgt = toNum(target);
  const bad = tgt === null || tgt < 1 || tgt > 100 ? "Enter a target from 1 to 100." : items.some((i) => i.weight < 0 || (i.score ?? 0) < 0) ? "Weights and marks cannot be negative." : total > 100.01 ? `The weights add up to ${fmt(total)}%. Bring them to 100% or less.` : "";
  return (
    <div className="mt-6 max-w-2xl">
      <ul className="grid gap-3">
        {rows.map((r) => (
          <li key={r.id} className="grid grid-cols-[1fr_5.5rem_5.5rem] items-end gap-3">
            <div><label className="label" htmlFor={`n${r.id}`}>Assessment</label><input id={`n${r.id}`} className="field" value={r.name} onChange={(e) => set(r.id, { name: e.target.value })} /></div>
            <div><label className="label" htmlFor={`w${r.id}`}>Weight %</label><input id={`w${r.id}`} type="number" min={0} max={100} step="any" className="field" value={r.weight} onChange={(e) => set(r.id, { weight: e.target.value })} /></div>
            <div><label className="label" htmlFor={`s${r.id}`}>Mark %</label><input id={`s${r.id}`} type="number" min={0} step="any" className="field" placeholder="Not yet" value={r.score} onChange={(e) => set(r.id, { score: e.target.value })} /></div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <button className="btn btn-quiet" onClick={() => setRows([...rows, { id: Math.max(...rows.map((r) => r.id)) + 1, name: "", weight: "", score: "" }])}>Add assessment</button>
        <button className="text-btn" disabled={rows.length < 2} onClick={() => setRows(rows.slice(0, -1))}>Remove last</button>
        <div className="w-32"><label className="label" htmlFor="tgt">Target %</label><input id="tgt" type="number" min={1} max={100} step="any" className="field" value={target} onChange={(e) => setTarget(e.target.value)} /></div>
      </div>
      <p aria-live="polite" className={`mt-6 p-5 font-display text-2xl font-semibold ${bad ? "border border-bad text-bad" : "bg-sun text-[#10243e] shadow-[0_8px_0_var(--sun-edge)]"}`}>{bad || outlookText(items, tgt as number)}</p>
    </div>
  );
}

export function Attendance() {
  const [f, setF] = useState({ attended: "27", held: "32", required: "75" });
  const [a, h, r] = [toNum(f.attended), toNum(f.held), toNum(f.required)];
  const bad = a === null || h === null || r === null ? "Fill in all three numbers." : a < 0 || h < 0 || !Number.isInteger(a) || !Number.isInteger(h) ? "Use whole numbers of classes." : a > h ? "Classes attended cannot be more than classes held." : r < 1 || r > 100 ? "Enter a requirement from 1 to 100." : "";
  return (
    <div className="mt-6 max-w-2xl">
      <div className="grid gap-4 sm:grid-cols-3">
        {([["attended", "Classes attended"], ["held", "Classes held so far"], ["required", "Required %"]] as const).map(([k, l]) => (
          <div key={k}><label className="label" htmlFor={k}>{l}</label><input id={k} type="number" min={0} className="field" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>
        ))}
      </div>
      <p aria-live="polite" className={`mt-6 p-5 font-display text-2xl font-semibold ${bad ? "border border-bad text-bad" : "bg-sun text-[#10243e] shadow-[0_8px_0_var(--sun-edge)]"}`}>{bad || attendanceText(a as number, h as number, r as number)}</p>
    </div>
  );
}
