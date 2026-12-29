import type { Metadata } from "next";
import { SITE } from "@/lib/site";
export const metadata: Metadata = { title: "Contact", description: "How to reach the people who make Heftly.", alternates: { canonical: "/contact" } };
export default function Page() {
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="text-5xl">Contact</h1>
      <div className="prose mt-6">
        <p>Email <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a> to report a problem, suggest a feature or ask about your privacy.</p>
        <h2>If an outline was read wrongly</h2>
        <p>Send the lines that went wrong and what you expected to see. Remove names and student numbers first. Real examples from different universities are the best way to improve the reader.</p>
        <h2>If your courses have disappeared</h2>
        <p>Heftly stores your courses only in your browser, so we have no copy to restore. Check that you are using the same browser and device as before, and not a private window. If you downloaded a backup, you can restore it at the bottom of the Courses page.</p>
      </div>
    </div>
  );
}
