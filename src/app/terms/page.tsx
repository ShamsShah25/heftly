import type { Metadata } from "next";
import { SITE } from "@/lib/site";
export const metadata: Metadata = { title: "Terms of use", description: "The terms for using Heftly.", alternates: { canonical: "/terms" } };
export default function Page() {
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="text-5xl">Terms of use</h1>
      <div className="prose mt-6">
        <p>Last updated 29 December 2026.</p>
        <p>By using Heftly you agree to these terms. If you do not agree, please do not use it.</p>
        <h2>What you can expect</h2>
        <p>Heftly is free to use for your own studies, with no paid features. We may change, pause or stop it. Because your data is stored on your device, keep a backup of anything you would not want to lose.</p>
        <h2>Check important dates and rules</h2>
        <p>Heftly helps you plan. It does not know your university&apos;s regulations, and it can misread an outline. Your official course documents always come first. You are responsible for checking deadlines, weights, grade requirements and attendance rules before acting on them.</p>
        <h2>Using it fairly</h2>
        <p>Do not try to disrupt the site, break its security, or use class links to mislead or harass other people. Only share material that you have the right to share.</p>
        <h2>Our responsibility</h2>
        <p>Heftly is provided as it is, without a promise that it will always be available or free of errors. As far as the law allows, SochiX is not liable for missed deadlines, lost marks, lost data or other indirect loss from using it. Nothing here limits rights that cannot be limited by law.</p>
        <h2>Contact</h2>
        <p>Questions about these terms can go to <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
      </div>
    </div>
  );
}
