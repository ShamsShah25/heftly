"use client";
import { useStorageOk } from "@/lib/store";
import { en } from "@/messages/en";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const ok = useStorageOk();
  return (
    <div className="wrap py-8 md:py-12">
      {!ok && <p role="alert" className="mb-6 rounded-md border border-bad p-3 text-bad">{en.storageError}</p>}
      {children}
    </div>
  );
}
