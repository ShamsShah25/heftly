import type { Metadata } from "next";
import { SITE } from "@/lib/site";
export const metadata: Metadata = { title: "Privacy policy", description: "What Heftly stores, where it stays, and what the hosting and advertising providers can see.", alternates: { canonical: "/privacy" } };
export default function Page() {
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="text-5xl">Privacy policy</h1>
      <div className="prose mt-6">
        <p>Last updated 29 December 2026.</p>
        <p>Heftly is run by SochiX in Pakistan. There are no accounts, and we do not receive your courses, marks, attendance or outlines.</p>
        <h2>What stays on your device</h2>
        <p>Everything you enter is saved in your browser&apos;s local storage. Files and text you add are read in your browser and are not uploaded. If you use on-device AI, your browser runs the model and may first download it from the browser&apos;s maker. You can delete everything from the Courses page at any time, or by clearing this site&apos;s data in your browser.</p>
        <h2>Class links</h2>
        <p>When you share a course, its name, credits, attendance rule, assessments, weights, dates and estimated hours are placed inside the link itself. Your marks, progress, target and attendance record are left out. The part of the link holding this data is not sent to our server, but anyone who has the link can read it.</p>
        <h2>What our host sees</h2>
        <p>The site is hosted by Vercel. Like any web host, it processes your IP address, browser type and the pages requested in order to deliver the site and protect it from abuse. We do not use analytics or tracking of our own.</p>
        <h2>Advertising</h2>
        <p>We may show Google AdSense adverts on guide and tool pages. If they are switched on, Google and its partners may use cookies or similar technology to serve adverts, including adverts based on your earlier visits to this and other websites. You can turn off personalised adverts in <a className="link" href="https://adssettings.google.com">Google&apos;s ad settings</a>, and read <a className="link" href="https://policies.google.com/technologies/partner-sites">how Google uses information from sites that use its services</a>. Where the law requires consent, you will be asked first. We never pass your course data to advertisers.</p>
        <h2>Your rights</h2>
        <p>Depending on where you live, you may have the right to access, correct or delete personal data. Since your course data is only on your device, you already control it. If you email us, we keep the message so we can answer you, and will delete it when you ask.</p>
        <h2>Contact</h2>
        <p>Write to <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a>. If this policy changes, the date at the top will change with it.</p>
      </div>
    </div>
  );
}
