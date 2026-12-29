"use client";
import { useMemo, useState } from "react";
import { explain, planSession, rankTasks } from "@/lib/engine";
import { sampleCourses } from "@/lib/sample";
import { BlockStack } from "./BlockStack";
import { TimePicker, timeLabel } from "./TimePicker";

const DAY = "2027-01-11"; // Fixed, so the example reads the same for everyone.

export function HeroDemo() {
  const [minutes, setMinutes] = useState(60);
  const ranked = useMemo(() => rankTasks(sampleCourses(DAY), DAY), []);
  const plan = planSession(ranked, minutes);
  const picked = new Set(plan.map((p) => p.task.id));
  return (
    <div className="grid gap-6">
      <TimePicker name="demo-time" legend="How much time do you have?" value={minutes} onChange={setMinutes} />
      <BlockStack
        label={`Example week. Do now: ${plan.map((p) => p.task.title).join(", ")}.`}
        blocks={ranked.map((r) => ({ id: r.task.id, title: r.task.title, weight: r.task.weight, color: r.course.color, picked: picked.has(r.task.id) }))}
      />
      <div aria-live="polite">
        <p className="font-display text-xl font-semibold">
          {plan.map((p, i) => `${i ? "then " : ""}${p.task.title} for ${timeLabel(p.minutes)}`).join(", ")}
        </p>
        <p className="mt-1 text-soft">{explain(plan[0], DAY)}</p>
        <p className="mt-2 text-sm text-soft">Example week. Thicker blocks are worth more of the grade.</p>
      </div>
    </div>
  );
}
