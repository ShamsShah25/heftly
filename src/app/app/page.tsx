import type { Metadata } from "next";
import { Today } from "@/components/Today";
export const metadata: Metadata = { title: "Today", description: "See what to study right now, based on marks, deadlines and the time you have.", alternates: { canonical: "/app" } };
export default function Page() { return <Today />; }
