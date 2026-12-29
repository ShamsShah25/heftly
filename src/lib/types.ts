export const TASK_TYPES = ["assignment", "essay", "quiz", "exam", "project", "lab", "presentation", "reading", "other"] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  /** Percent of the final course grade, 0 to 100. */
  weight: number;
  /** Local calendar date, YYYY-MM-DD, or null when not announced yet. */
  due: string | null;
  /** The student's estimate of total working hours. */
  hours: number;
  minutesSpent: number;
  done: boolean;
  /** Percent score, once marked. */
  score: number | null;
}

export interface Course {
  id: string;
  name: string;
  color: number;
  credits: number;
  target: number;
  attendance: { required: number; attended: number; held: number } | null;
  tasks: Task[];
}

export interface FocusSession {
  courseId: string;
  taskId: string;
  startedAt: number;
  minutes: number;
}

export interface AppState {
  v: 1;
  sample: boolean;
  courses: Course[];
  focus: FocusSession | null;
}

export type DateOrder = "dmy" | "mdy";
