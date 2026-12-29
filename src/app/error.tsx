"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="wrap py-16"><h1 className="text-5xl">This page stopped working</h1><p className="mt-3 text-lg text-soft">Your courses are still saved on this device. Try again, and reload the page if it happens twice.</p><button className="btn mt-6" onClick={reset}>Try again</button></div>;
}
