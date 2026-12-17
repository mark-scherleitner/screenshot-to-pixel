export type StarId = 1 | 2 | 3;

export type Step = { id: string; label: string; done: boolean };

export type Task = {
  id: string;
  title: string;
  starId: StarId;
  today: boolean;
  done: boolean;
  checklist: Step[];
};

export type NorthStar = {
  id: StarId;
  name: string;
  note: string;
  progress: number;
  week: number[];
};

export const NORTH_STARS: NorthStar[] = [
  { id: 1, name: "North Star 1", note: "Long-term goal", progress: 62, week: [3, 5, 2, 6, 4, 1, 0] },
  { id: 2, name: "North Star 2", note: "Long-term goal", progress: 41, week: [1, 2, 4, 3, 5, 2, 0] },
  { id: 3, name: "North Star 3", note: "Long-term goal", progress: 24, week: [0, 2, 1, 3, 1, 4, 0] },
];

const steps = (taskId: string, done: number, total: number): Step[] =>
  Array.from({ length: total }, (_, i) => ({
    id: `${taskId}-s${i + 1}`,
    label: `Step ${i + 1}`,
    done: i < done,
  }));

export const INITIAL_TASKS: Task[] = [
  { id: "t1", title: "Task 1", starId: 1, today: true, done: false, checklist: steps("t1", 2, 4) },
  { id: "t2", title: "Task 2", starId: 2, today: true, done: false, checklist: steps("t2", 1, 3) },
  { id: "t3", title: "Task 3", starId: 1, today: true, done: true, checklist: steps("t3", 3, 3) },
  { id: "t4", title: "Task 4", starId: 3, today: true, done: true, checklist: [] },
  { id: "t5", title: "Task 5", starId: 2, today: true, done: true, checklist: steps("t5", 2, 2) },
  { id: "t6", title: "Task 6", starId: 1, today: false, done: false, checklist: steps("t6", 0, 3) },
  { id: "t7", title: "Task 7", starId: 2, today: false, done: false, checklist: [] },
  { id: "t8", title: "Task 8", starId: 3, today: false, done: false, checklist: steps("t8", 1, 3) },
];

export const INITIAL_SECONDS = 24 * 60 + 13;
export const SESSION_SECONDS = 45 * 60;

export const TODAY_LABEL = "Thursday, 17 December";

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function formatTime(total: number): string {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export function starVar(id: StarId): string {
  return `var(--ns-${id})`;
}
