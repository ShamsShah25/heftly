import type { Course } from "./types";
import { cleanCourse, uid } from "./validate";

/**
 * A shared class travels inside the link's #fragment, which browsers never send to a server.
 * Scores, progress, targets and attendance records are left out.
 */
type Packed = [name: string, credits: number, required: number, tasks: [string, string, number, string | null, number][]];
const MAX_BYTES = 200_000;

const b64 = (b: Uint8Array) => {
  let s = "";
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function drain(stream: ReadableStream<Uint8Array>, max = Infinity): Promise<Uint8Array> {
  const parts: Uint8Array[] = [];
  let size = 0;
  const reader = stream.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) { await reader.cancel(); throw new Error("too large"); }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

export async function encodeCourse(c: Course): Promise<string> {
  const packed: Packed = [c.name, c.credits, c.attendance?.required ?? 0, c.tasks.map((t) => [t.title, t.type, t.weight, t.due, t.hours])];
  const stream = new Blob([JSON.stringify(packed)]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return b64(await drain(stream as ReadableStream<Uint8Array>));
}

export async function decodeCourse(code: string): Promise<Course> {
  if (code.length > 60_000) throw new Error("too large");
  const stream = new Blob([unb64(code)]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  const p = JSON.parse(new TextDecoder().decode(await drain(stream as ReadableStream<Uint8Array>, MAX_BYTES))) as unknown;
  if (!Array.isArray(p) || typeof p[0] !== "string" || !Array.isArray(p[3])) throw new Error("not a class");
  return cleanCourse({
    id: uid(), name: p[0], credits: p[1],
    attendance: Number(p[2]) > 0 ? { required: p[2], attended: 0, held: 0 } : null,
    tasks: p[3].filter(Array.isArray).map((t) => ({ title: t[0], type: t[1], weight: t[2], due: t[3], hours: t[4] })),
  });
}
