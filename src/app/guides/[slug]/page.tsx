import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Prose } from "@/components/Prose";
import { GUIDES } from "@/lib/guides";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug);
  if (!g) return {};
  return { title: g.title, description: g.description, alternates: { canonical: `/guides/${slug}` }, openGraph: { type: "article", title: g.title, description: g.description, modifiedTime: g.updated } };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug);
  if (!g) notFound();
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, dateModified: g.updated, datePublished: g.updated,
    author: { "@type": "Organization", name: SITE.maker, url: SITE.makerUrl }, publisher: { "@type": "Organization", name: SITE.name }, mainEntityOfPage: `${SITE.url}/guides/${slug}` };
  return (
    <article className="wrap py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <h1 className="max-w-3xl text-4xl sm:text-5xl">{g.title}</h1>
      <div className="prose mt-6"><Prose parts={g.body} /></div>
      <Link href={g.cta[0]} className="btn mt-6">{g.cta[1]}</Link>
      <AdSlot />
      <nav aria-label="More guides" className="mt-14 max-w-2xl border-t border-line pt-6">
        <h2 className="text-2xl">More guides</h2>
        <ul className="mt-2">{GUIDES.filter((x) => x.slug !== slug).slice(0, 3).map((x) => <li key={x.slug} className="py-1.5"><Link className="link" href={`/guides/${x.slug}`}>{x.title}</Link></li>)}</ul>
      </nav>
    </article>
  );
}
