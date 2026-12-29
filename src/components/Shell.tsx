"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { en } from "@/messages/en";

export function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
      <path d="M3 21 L9 17.500 H29 L23 21Z" fill="#ffe08c" /><path d="M23 21 L29 17.500 V24.500 L23 28Z" fill="#d39a0c" /><path d="M3 21H23V28H3Z" fill="#ffc83d" />
      <path d="M3 14 L9 10.500 H29 L23 14Z" fill="#a3d8fb" /><path d="M23 14 L29 10.500 V17.500 L23 21Z" fill="#2f86bf" /><path d="M3 14H23V21H3Z" fill="#5cb8f5" />
      <path d="M3 8.500 L9 5 H29 L23 8.500Z" fill="#ffb3a7" /><path d="M23 8.500 L29 5 V10.500 L23 14Z" fill="#cf5745" /><path d="M3 8.500H23V14H3Z" fill="#ff8674" />
    </svg>
  );
}

export function Header() {
  const path = usePathname();
  const links = [["/app", en.nav.today], ["/app/courses", en.nav.courses], ["/tools", en.nav.tools], ["/guides", en.nav.guides]] as const;
  const active = (h: string) => (h === "/app" ? path === "/app" : path.startsWith(h));
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return (
    <header className="border-b border-line bg-card">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 py-2">
        <Link href="/" aria-label={en.nav.home} className="flex min-h-11 items-center gap-2 font-display text-2xl font-bold"><Logo />Heftly</Link>
        <nav aria-label="Main" className="-mx-2 flex max-sm:w-full max-sm:justify-between">
          {links.map(([href, text]) => (
            <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
              className="flex min-h-11 items-center px-2 font-semibold decoration-sun decoration-4 underline-offset-8 hover:underline aria-[current=page]:underline sm:px-3">{text}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
