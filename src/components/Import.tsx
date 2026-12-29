"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fmt } from "@/lib/engine";
import { formatDate } from "@/lib/dates";
import { decodeCourse } from "@/lib/share";
import { COLOR_COUNT } from "@/lib/validate";
import { saveCourse, useApp } from "@/lib/store";
import type { Course } from "@/lib/types";
import { Loading } from "./Today";

export function Import() {
  const state = useApp();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null | "bad">(null);
  useEffect(() => {
    const load = () => decodeCourse(location.hash.slice(1)).then(setCourse, () => setCourse("bad"));
    void load();
    addEventListener("hashchange", load);
    return () => removeEventListener("hashchange", load);
  }, []);
  if (course === "bad") {
    return (
      <div className="max-w-xl">
        <h1 className="text-4xl">This class link is incomplete</h1>
        <p className="mt-3 text-lg text-soft">Some apps cut long links short. Ask your classmate to send it again, or add the course yourself.</p>
        <Link href="/app/add" className="btn mt-6">Add a course</Link>
      </div>
    );
  }
  if (!state || !course) return <Loading />;
  const same = !state.sample && state.courses.some((c) => c.name === course.name);
  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl">{course.name}</h1>
      <p className="mt-3 text-lg text-soft">A classmate shared this course with you. Check the details against your own outline, since anyone can make a class link.</p>
      <ul className="mt-6">
        {course.tasks.map((t) => (
          <li key={t.id} className="flex flex-wrap justify-between gap-x-4 border-t border-line py-2.5"><span className="font-semibold">{t.title}</span><span className="text-soft">{fmt(t.weight)}%, {t.due ? formatDate(t.due) : "no date yet"}</span></li>
        ))}
      </ul>
      {same && <p className="mt-4 font-semibold">You already have a course with this name. Adding it will create a second one.</p>}
      <button className="btn mt-6" onClick={() => { saveCourse({ ...course, color: state.sample ? 0 : state.courses.length % COLOR_COUNT }); router.push("/app"); }}>Add this course</button>
    </div>
  );
}
