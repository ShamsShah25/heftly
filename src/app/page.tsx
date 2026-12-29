import type { Metadata } from "next";
import Link from "next/link";
import { HeroDemo } from "@/components/HeroDemo";
import { SITE } from "@/lib/site";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const ld = {
    "@context": "https://schema.org", "@type": "WebApplication", name: SITE.name, url: SITE.url, description: SITE.description,
    applicationCategory: "EducationalApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <section className="wrap grid gap-10 py-10 md:grid-cols-[1.05fr_1fr] md:py-16">
        <div>
          <h1 className="text-5xl sm:text-6xl">Everything is due. What do you do first?</h1>
          <p className="mt-5 max-w-[34rem] text-xl text-soft">
            Tell Heftly how long you have. It looks at what each piece of work is worth, when it is due and how much is left, then gives you one clear place to start.
          </p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Link href="/app/add" className="btn">Add your first course</Link>
            <Link href="/app" className="btn btn-quiet">Open Today</Link>
          </div>
          <p className="mt-6 max-w-[34rem] text-soft">Free, with no account. Your courses and grades stay on your device.</p>
        </div>
        <HeroDemo />
      </section>

      <section className="border-y border-line bg-card py-14">
        <div className="wrap grid gap-x-14 gap-y-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl">Paste the outline you already have</h2>
            <p className="mt-3 text-soft">Drop in a PDF or paste the text. Heftly finds the assessments, weights and dates, then shows you everything to check before it is saved. It is read on your device, not uploaded.</p>
          </div>
          <div>
            <h2 className="text-3xl">See what you need to pass</h2>
            <p className="mt-3 text-soft">Enter marks as they arrive. Each course shows the average you need on what is left to reach your target, and says so plainly when a target is out of reach.</p>
          </div>
          <div>
            <h2 className="text-3xl">Know if you can miss a class</h2>
            <p className="mt-3 text-soft">Many universities bar students who fall below an attendance rule. Tap after each class and see how many you can miss, or how many you must attend to recover.</p>
          </div>
          <div>
            <h2 className="text-3xl">Set it up once for the whole class</h2>
            <p className="mt-3 text-soft">Share one link and classmates get the same assessments and dates in a tap. Your marks, targets and attendance are never in the link.</p>
          </div>
        </div>
      </section>

      <section className="wrap py-14">
        <h2 className="text-3xl">Read before your next deadline</h2>
        <ul className="mt-5 grid gap-x-14 md:grid-cols-2">
          {GUIDES.slice(0, 4).map((g) => (
            <li key={g.slug} className="border-t border-line py-4">
              <Link href={`/guides/${g.slug}`} className="font-display text-xl font-semibold hover:underline">{g.title}</Link>
              <p className="mt-1 text-soft">{g.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
