import type { Metadata } from "next";
import { Courses } from "@/components/Courses";
export const metadata: Metadata = { title: "Courses", description: "Your courses, marks, targets and attendance.", alternates: { canonical: "/app/courses" } };
export default function Page() { return <Courses />; }
