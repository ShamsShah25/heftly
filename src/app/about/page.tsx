import type { Metadata } from "next";
import { SITE } from "@/lib/site";
export const metadata: Metadata = { title: "About", description: "Why Heftly exists, how it decides what comes first, and who makes it.", alternates: { canonical: "/about" } };
export default function Page() {
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="text-5xl">About</h1>
      <div className="prose mt-6">
        <p>Heftly answers one question: with the time you have right now, what should you work on? Planners are good at storing deadlines. They rarely tell you that tonight belongs to the essay and not the quiz.</p>
        <h2>How it decides</h2>
        <p>Each task gets a score from two things. The first is how much of the grade you gain for each hour of work left. The second is how much of the time before the deadline that work will use up. The highest score comes first, and work due today or tomorrow is moved up because there is no later chance to do it. Courses with more credits count for more.</p>
        <p>These are ordinary calculations and not a prediction about you. The result is only as good as the weights, dates and hours you enter. Heftly assumes about two hours a day for any one task when it judges how tight a deadline is.</p>
        <h2>Where AI is used</h2>
        <p>Reading an outline works without AI. If your browser has a language model built in, you can choose to use it for outlines that are hard to read. It runs on your device, and you check every result before it is saved.</p>
        <h2>Why it is free</h2>
        <p>Heftly has no paid plan and no limits. It keeps your data on your device, so it costs little to run. In future, adverts may appear on the guide and tool pages to cover costs. They will not appear on the planner.</p>
        <h2>Who makes it</h2>
        <p>Heftly is made by <a className="link" href={SITE.makerUrl}>{SITE.maker}</a>, a technology agency in Pakistan founded by a university student.</p>
      </div>
    </div>
  );
}
