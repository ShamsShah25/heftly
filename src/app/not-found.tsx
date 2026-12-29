import Link from "next/link";
export default function NotFound() {
  return <div className="wrap py-16"><h1 className="text-5xl">This page does not exist</h1><p className="mt-3 text-lg text-soft">The address may be mistyped, or the page has moved.</p><Link href="/app" className="btn mt-6">Open Today</Link></div>;
}
