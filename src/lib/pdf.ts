"use client";
/** Reads the text of a PDF inside the browser. The file never leaves the device. */
export async function readPdf(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
  const doc = await task.promise;
  const out: string[] = [];
  for (let p = 1; p <= Math.min(doc.numPages, 60); p++) {
    const { items } = await (await doc.getPage(p)).getTextContent();
    // Rebuild visual rows, so a table row stays on one line.
    const rows: { y: number; cells: { x: number; s: string }[] }[] = [];
    for (const it of items) {
      if (!("str" in it) || !it.str.trim()) continue;
      const [x, y] = [it.transform[4] as number, it.transform[5] as number];
      const row = rows.find((r) => Math.abs(r.y - y) < 3);
      if (row) row.cells.push({ x, s: it.str });
      else rows.push({ y, cells: [{ x, s: it.str }] });
    }
    rows.sort((a, b) => b.y - a.y);
    for (const r of rows) out.push(r.cells.sort((a, b) => a.x - b.x).map((c) => c.s).join(" "));
  }
  await task.destroy();
  return out.join("\n");
}
