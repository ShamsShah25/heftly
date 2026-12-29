import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { FinalGrade } from "@/components/Calculators";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = { title: "Final grade calculator", description: "Find the score you need on your final exam or remaining coursework to reach your target grade.", alternates: { canonical: "/tools/final-grade-calculator" } };

export default function Page() {
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="text-4xl sm:text-5xl">Final grade calculator</h1>
      <p className="mt-3 max-w-2xl text-lg text-soft">Fill in the marks you have and leave the rest empty. The answer updates as you type.</p>
      <FinalGrade />
      <div className="prose mt-12">
        <Prose parts={[{"h": "How the answer is worked out"}, "Each mark is multiplied by its weight to find the points you have banked. Your target minus those points, divided by the weight that is left, gives the average you need on everything still to come.", {"h": "If your weights do not reach 100%"}, "The missing part is treated as work that has not been marked yet. Add it as its own row if you know what it is, so the answer matches your course outline.", {"h": "If your university uses letters or a 4.0 scale"}, "Look up the percentage that matches the grade you want in your own grading table, then use that as the target. The cut-offs differ between universities, so there is no single conversion that works everywhere.", {"h": "What this does not include"}, "Curves, dropped quizzes, extra credit and minimum marks in the final are set by your course. Check the outline for them before you rely on the number."]} />
        <p>For the full method, read <Link className="link" href="/guides/what-grade-do-i-need-on-the-final">what do I need on the final</Link>.</p>
      </div>
      <AdSlot />
    </div>
  );
}
