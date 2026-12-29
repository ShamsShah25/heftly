import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Attendance } from "@/components/Calculators";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = { title: "Attendance calculator", description: "Work out how many classes you can miss, or must attend, under a 75%, 80% or any other attendance rule.", alternates: { canonical: "/tools/attendance-calculator" } };

export default function Page() {
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="text-4xl sm:text-5xl">Attendance calculator</h1>
      <p className="mt-3 max-w-2xl text-lg text-soft">Works with any minimum attendance rule. Count each lecture, lab or session the way your university does.</p>
      <Attendance />
      <div className="prose mt-12">
        <Prose parts={[{"h": "How it is worked out"}, "If you are above the line, the calculator finds how many classes in a row you could miss before your percentage drops below it. If you are under the line, it finds how many in a row you must attend to get back.", {"h": "A quick example"}, "With 27 of 32 classes attended you are at 84.4%. Under a 75% rule you could miss the next four and finish on 27 of 36, which is exactly 75%.", {"h": "Before you skip"}, "Universities differ on late arrivals, medical leave and whether labs count separately. Some also need you to be above the line on a fixed date, not only at the end of term. Your department's rule is the one that counts."]} />
        <p>For the full method, read <Link className="link" href="/guides/attendance-rule-how-many-classes-can-i-miss">how many classes can you miss</Link>.</p>
      </div>
      <AdSlot />
    </div>
  );
}
