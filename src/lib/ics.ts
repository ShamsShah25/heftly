import type { Course } from "./types";
import { addDays } from "./dates";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");

/** Fold to 75 octets, as RFC 5545 requires, without splitting a multi-byte character. */
function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = "";
  let size = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (size + n > (out.length ? 74 : 75)) { out.push(cur); cur = ""; size = 0; }
    cur += ch;
    size += n;
  }
  out.push(cur);
  return out.join("\r\n ");
}

export function buildCalendar(courses: Course[], now: Date): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Heftly//Deadlines//EN", "CALSCALE:GREGORIAN"];
  for (const c of courses) for (const t of c.tasks) {
    if (!t.due || t.done) continue;
    lines.push(
      "BEGIN:VEVENT", `UID:${t.id}@heftly`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${t.due.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${addDays(t.due, 1).replace(/-/g, "")}`,
      `SUMMARY:${esc(`${t.title} (${c.name})`)}`, `DESCRIPTION:${esc(t.weight ? `Worth ${t.weight}% of ${c.name}.` : c.name)}`,
      "TRANSP:TRANSPARENT",
      ...[3, 1].flatMap((d) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(t.title)}`, `TRIGGER:-P${d}D`, "END:VALARM"]),
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
