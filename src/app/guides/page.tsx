import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";
export const metadata: Metadata = { title: "Study guides", description: "Short, practical guides on choosing what to study, grades, attendance and planning.", alternates: { canonical: "/guides" } };
export default function Page() {
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="text-5xl">Study guides</h1>
      <p className="mt-3 max-w-2xl text-lg text-soft">Short answers to the questions that come up every semester, with the working shown.</p>
      <ul className="mt-8 max-w-3xl">
        {GUIDES.map((g) => (
          <li key={g.slug} className="border-t border-line py-5"><Link href={`/guides/${g.slug}`} className="font-display text-2xl font-semibold hover:underline">{g.title}</Link><p className="mt-1 text-soft">{g.description}</p></li>
        ))}
      </ul>
    </div>
  );
}
