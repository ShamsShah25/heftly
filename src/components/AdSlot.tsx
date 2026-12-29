"use client";
import Script from "next/script";
import { useEffect } from "react";
import { ADS } from "@/lib/site";

/** Used only on guides and tools, never on the planner. Renders nothing until AdSense is configured. */
export function AdSlot() {
  const on = Boolean(ADS.client && ADS.slot);
  useEffect(() => {
    if (!on) return;
    try {
      const w = window as unknown as { adsbygoogle?: object[] };
      (w.adsbygoogle ??= []).push({});
    } catch { /* An ad blocker is fine. */ }
  }, [on]);
  if (!on) return null;
  return (
    <aside aria-label="Advertisement" className="my-10 min-h-72 max-w-2xl">
      <p className="mb-1 text-sm text-soft">Advertisement</p>
      <Script id="adsense" async strategy="lazyOnload" crossOrigin="anonymous" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS.client}`} />
      <ins className="adsbygoogle block" style={{ display: "block" }} data-ad-client={ADS.client} data-ad-slot={ADS.slot} data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
}
