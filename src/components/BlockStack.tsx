export const COLORS = [
  { face: "#ffc83d", top: "#ffe08c", side: "#d39a0c" },
  { face: "#ff8674", top: "#ffb3a7", side: "#cf5745" },
  { face: "#5cb8f5", top: "#a3d8fb", side: "#2f86bf" },
  { face: "#45c998", top: "#90e2c2", side: "#22936a" },
  { face: "#ad97fb", top: "#d1c4fd", side: "#7a62cf" },
  { face: "#ff97c6", top: "#ffc4de", side: "#cd6093" },
];

export interface Block { id: string; title: string; weight: number; color: number; picked: boolean }

const W = 262, DX = 30, DY = 17, SHIFT = 44;

/** Work drawn as solid blocks. Thickness is the share of the grade, and picked blocks slide out. */
export function BlockStack({ blocks, label }: { blocks: Block[]; label: string }) {
  const h = blocks.map((b) => Math.round(28 + b.weight * 1.7));
  const total = h.reduce((a, b) => a + b, 0);
  let y = DY + 2;
  const placed = blocks.map((b, i) => { const at = y; y += h[i]; return { b, h: h[i], y: at }; });
  return (
    <svg viewBox={`0 0 ${W + DX + SHIFT + 4} ${total + DY + 6}`} role="img" aria-label={label} className="block w-full max-w-md">
      {placed.toReversed().map(({ b, h, y }) => {
        const c = COLORS[b.color] ?? COLORS[0];
        return (
          <g key={b.id} transform={`translate(${SHIFT + 1} ${y})`}>
            <g className="slab" style={{ transform: `translateX(${b.picked ? -SHIFT : 0}px)` }} opacity={1}>
              <path d={`M0 0 L${DX} ${-DY} H${W + DX} L${W} 0Z`} fill={c.top} stroke="#10243e" strokeWidth="1.2" strokeLinejoin="round" />
              <path d={`M${W} 0 L${W + DX} ${-DY} V${h - DY} L${W} ${h}Z`} fill={c.side} stroke="#10243e" strokeWidth="1.2" strokeLinejoin="round" />
              <rect width={W} height={h} fill={c.face} stroke="#10243e" strokeWidth="1.2" />
              <text x="12" y={h / 2 + 5} fontSize="15" fontWeight="650" fill="#10243e">{b.title.length > 25 ? b.title.slice(0, 24) + "…" : b.title}</text>
              <text x={W - 12} y={h / 2 + 5} fontSize="15" fontWeight="700" textAnchor="end" fill="#10243e">{b.weight}%</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
