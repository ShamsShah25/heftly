import type { Course } from "./types";
import { addDays } from "./dates";
import { cleanCourse } from "./validate";

export function sampleCourses(today: string): Course[] {
  const at = (n: number) => addDays(today, n);
  const raw = [
    { id: "s-stats", name: "Statistics", color: 2, credits: 3, target: 75, attendance: { required: 75, attended: 17, held: 20 }, tasks: [
      { id: "s1", title: "Quiz 3", type: "quiz", weight: 5, due: at(1), hours: 1 },
      { id: "s2", title: "Final exam", type: "exam", weight: 45, due: at(38), hours: 20 },
      { id: "s3", title: "Midterm", type: "exam", weight: 30, due: at(-12), hours: 9, done: true, score: 68 },
    ] },
    { id: "s-hist", name: "World History", color: 1, credits: 3, target: 70, tasks: [
      { id: "s4", title: "Essay 2", type: "essay", weight: 25, due: at(4), hours: 7 },
      { id: "s5", title: "Reading notes", type: "reading", weight: 2, due: at(2), hours: 1.5 },
    ] },
    { id: "s-prog", name: "Programming", color: 3, credits: 4, target: 80, attendance: { required: 80, attended: 14, held: 19 }, tasks: [
      { id: "s6", title: "Group project", type: "project", weight: 30, due: at(16), hours: 14 },
      { id: "s7", title: "Lab 5", type: "lab", weight: 4, due: at(3), hours: 2 },
    ] },
  ];
  return raw.map((c, i) => cleanCourse(c, i));
}
