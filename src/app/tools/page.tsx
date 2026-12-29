import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Free student calculators", description: "Free calculators for final grades and attendance. No sign-up.", alternates: { canonical: "/tools" } };
const TOOLS = [
  ["/tools/final-grade-calculator", "Final grade calculator", "Enter your marks and weights to see the score you need on what is left."],
  ["/tools/attendance-calculator", "Attendance calculator", "See how many classes you can miss, or how many you must attend to recover."],
  ["/app/add", "Course outline reader", "Turn a syllabus into a list of assessments, weights and dates you can send to your calendar."],
];
export default function Page() {
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="text-5xl">Student tools</h1>
      <p className="mt-3 max-w-2xl text-lg text-soft">Quick answers without setting anything up.</p>
      <ul className="mt-8 max-w-3xl">
        {TOOLS.map(([h, t, d]) => <li key={h} className="border-t border-line py-5"><Link href={h} className="font-display text-2xl font-semibold hover:underline">{t}</Link><p className="mt-1 text-soft">{d}</p></li>)}
      </ul>
    </div>
  );
}
