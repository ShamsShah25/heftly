import { describe, expect, it } from "vitest";
import { attendanceOutlook, gradeOutlook, planSession, rankTasks } from "@/lib/engine";
import { findDate, parseOutline } from "@/lib/parse";
import { buildCalendar } from "@/lib/ics";
import { decodeCourse, encodeCourse } from "@/lib/share";
import { cleanCourse, cleanState } from "@/lib/validate";
import { daysUntil } from "@/lib/dates";

const NOW = new Date(2027, 0, 10);
const T = "2027-01-10";
const course = (name: string, tasks: object[], extra = {}) => cleanCourse({ name, tasks, ...extra });

describe("ranking", () => {
  it("puts a heavier essay ahead of a tiny quiz due sooner", () => {
    const r = rankTasks([course("A", [{ title: "Quiz", weight: 1, due: "2027-01-11", hours: 1 }, { title: "Essay", weight: 20, due: "2027-01-14", hours: 6 }])], T);
    expect(r[0].task.title).toBe("Essay");
  });
  it("lets a decent quiz tomorrow beat a distant exam", () => {
    const r = rankTasks([course("A", [{ title: "Exam", weight: 40, due: "2027-02-20", hours: 20 }, { title: "Quiz", weight: 5, due: "2027-01-11", hours: 1 }])], T);
    expect(r[0].task.title).toBe("Quiz");
  });
  it("puts a quiz due tomorrow before an essay due in four days", () => {
    const r = rankTasks([course("A", [{ title: "Essay", weight: 25, due: "2027-01-14", hours: 7 }, { title: "Quiz", weight: 5, due: "2027-01-11", hours: 1 }])], T);
    expect(r[0].task.title).toBe("Quiz");
  });
  it("skips finished and marked work", () => {
    expect(rankTasks([course("A", [{ title: "x", done: true }, { title: "y", score: 0 }])], T)).toHaveLength(0);
  });
  it("uses exactly the time available", () => {
    const c = [course("A", [1, 2, 3, 4].map((i) => ({ title: `t${i}`, weight: 10, due: "2027-01-30", hours: 5 })))];
    for (const m of [15, 30, 60, 120, 240]) expect(planSession(rankTasks(c, T), m).reduce((s, x) => s + x.minutes, 0)).toBe(m);
  });
});

describe("grades", () => {
  it("finds the score needed", () => {
    const g = gradeOutlook([{ weight: 60, score: 70 }, { weight: 40, score: null }], 75);
    expect(g.needed).toBeCloseTo(82.5);
  });
  it("knows secured, out of reach and final", () => {
    expect(gradeOutlook([{ weight: 60, score: 100 }], 50).status).toBe("secured");
    expect(gradeOutlook([{ weight: 60, score: 20 }], 80).status).toBe("out-of-reach");
    expect(gradeOutlook([{ weight: 100, score: 80 }], 80).status).toBe("final");
  });
});

describe("attendance", () => {
  it("matches brute force", () => {
    for (const req of [60, 75, 80, 85]) for (let held = 1; held <= 40; held++) for (let a = 0; a <= held; a++) {
      const o = attendanceOutlook(a, held, req);
      const ok = (x: number, h: number) => x * 100 >= req * h;
      if (ok(a, held)) {
        expect(ok(a, held + o.canMiss)).toBe(true);
        expect(ok(a, held + o.canMiss + 1)).toBe(false);
      } else {
        const n = o.mustAttend as number;
        expect(ok(a + n, held + n)).toBe(true);
        expect(ok(a + n - 1, held + n - 1)).toBe(false);
      }
    }
  });
  it("handles a 100% rule", () => expect(attendanceOutlook(9, 10, 100).mustAttend).toBeNull());
});

describe("dates", () => {
  it.each([
    ["12 March 2027", "2027-03-12"], ["Fri, 12th Mar", "2027-03-12"], ["March 12, 2027", "2027-03-12"],
    ["2027-03-12", "2027-03-12"], ["12/03/2027", "2027-03-12"], ["25/02", "2027-02-25"], ["5-Feb-27", "2027-02-05"],
  ])("%s", (s, iso) => expect(findDate(s, "dmy", NOW)?.iso).toBe(iso));
  it("respects month-first and rejects impossible days", () => {
    expect(findDate("03/12/2027", "mdy", NOW)?.iso).toBe("2027-03-12");
    expect(findDate("31 Feb 2027", "dmy", NOW)).toBeNull();
  });
  it("counts across daylight saving", () => expect(daysUntil("2027-04-01", "2027-03-01")).toBe(31));
});

describe("outline reader", () => {
  it("reads a table and a schedule, and merges them", () => {
    const r = parseOutline(`Course: Introduction to Statistics
Attendance: minimum 75% required to sit the final
Grading
Assignment 1    10%
Midterm Exam    25%
Final Exam      45%   TBA
Total 100%
A 90-100%
Late work loses 10% per day
Schedule
Week 3: Assignment 1 due 5 February 2027
Week 8 - Midterm Exam, 12 March 2027
No class 23 March 2027`, "dmy", NOW);
    expect(r.courseName).toBe("Introduction to Statistics");
    expect(r.requiredAttendance).toBe(75);
    expect(r.tasks.map((t) => [t.title, t.type, t.weight, t.due])).toEqual([
      ["Assignment 1", "assignment", 10, "2027-02-05"], ["Midterm Exam", "exam", 25, "2027-03-12"], ["Final Exam", "exam", 45, null],
    ]);
  });
  it("reads one-line entries and split cells", () => {
    const r = parseOutline("Essay 2 (20%), due Mar 4 at 11:59 pm\nQuiz 3\n5%\n18 Feb 2027", "mdy", NOW);
    expect(r.tasks).toMatchObject([{ title: "Essay 2", weight: 20, due: "2027-03-04" }, { title: "Quiz 3", weight: 5, due: "2027-02-18" }]);
  });
  it("returns nothing for prose", () => expect(parseOutline("Welcome to the course.\nBe kind.", "dmy", NOW).tasks).toEqual([]));
});

describe("sharing and storage", () => {
  it("round trips without private data", async () => {
    const c = course("Física ✓", [{ title: "پروجیکٹ", type: "project", weight: 30, due: "2027-05-01", hours: 9, score: 55, done: true, minutesSpent: 40 }], { target: 91, attendance: { required: 80, attended: 3, held: 9 } });
    const d = await decodeCourse(await encodeCourse(c));
    expect(d.name).toBe(c.name);
    expect(d.tasks[0]).toMatchObject({ title: "پروجیکٹ", weight: 30, score: null, done: false, minutesSpent: 0 });
    expect(d.attendance).toEqual({ required: 80, attended: 0, held: 0 });
    expect(d.target).toBe(70);
  });
  it("rejects junk", async () => { await expect(decodeCourse("not-a-link")).rejects.toThrow(); });
  it("survives corrupt state", () => {
    expect(cleanState("x").courses).toEqual([]);
    expect(cleanState({ courses: [{ tasks: [{ weight: "abc", due: "2027-99-99" }] }], focus: { taskId: "gone" } })).toMatchObject({ focus: null, courses: [{ tasks: [{ weight: 0, due: null }] }] });
  });
  it("builds a valid calendar", () => {
    const ics = buildCalendar([course("Law, 101", [{ title: "é".repeat(80), due: "2027-01-31", weight: 5 }])], NOW);
    expect(ics).toContain("DTEND;VALUE=DATE:20270201");
    expect(ics).toContain("Law\\, 101");
    for (const l of ics.split("\r\n")) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
  });
});
