import type { Metadata } from "next";
import { Suspense } from "react";
import { Editor } from "@/components/Editor";
import { Loading } from "@/components/Today";
export const metadata: Metadata = { title: "Add a course", description: "Paste a course outline or upload a PDF to pull out assessments, weights and due dates.", alternates: { canonical: "/app/add" } };
export default function Page() { return <Suspense fallback={<Loading />}><Editor /></Suspense>; }
