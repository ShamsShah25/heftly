import type { Metadata } from "next";
import { Import } from "@/components/Import";
export const metadata: Metadata = { title: "A classmate shared a course", description: "Add a shared course, with its assessments and dates, to Heftly.", robots: { index: false } };
export default function Page() { return <Import />; }
