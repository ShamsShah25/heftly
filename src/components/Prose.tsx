import type { Part } from "@/lib/guides";
export function Prose({ parts }: { parts: Part[] }) {
  return parts.map((p, i) => {
    if (typeof p === "string") return <p key={i}>{p}</p>;
    if ("h" in p) return <h2 key={i}>{p.h}</h2>;
    if ("ul" in p) return <ul key={i}>{p.ul.map((x) => <li key={x}>{x}</li>)}</ul>;
    return <ol key={i}>{p.ol.map((x) => <li key={x}>{x}</li>)}</ol>;
  });
}
