import { forms } from "./data";

// Compare calendar days in the student's time zone, including across DST.
const intervals = [1, 3, 7, 14, 30];
export type Schedule = Record<number, { level: number; due: string }>;

function localDay(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function restoreSchedule(value: unknown): Schedule {
  const result: Schedule = {};
  if (!value || typeof value !== "object" || Array.isArray(value))
    return result;
  for (const [key, card] of Object.entries(value)) {
    const id = Number(key);
    if (!Number.isInteger(id) || String(id) !== key || !forms[id]) continue;
    const { level, due } = card ?? {};
    if (
      Number.isInteger(level) &&
      level >= 0 &&
      level < intervals.length &&
      typeof due === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(due) &&
      localDay(new Date(due + "T12:00:00")) === due
    )
      result[id] = { level, due };
  }
  return result;
}

export function recordAnswer(
  schedule: Schedule,
  id: number,
  correct: boolean,
  now = new Date(),
): Schedule {
  const current = schedule[id];
  // A correction after a hint, or an early rehearsal, cannot earn another step.
  if (correct && current && current.due > localDay(now)) return schedule;
  const level =
    correct && current ? Math.min(current.level + 1, intervals.length - 1) : 0;
  const next = new Date(now);
  next.setDate(now.getDate() + intervals[level]);
  return { ...schedule, [id]: { level, due: localDay(next) } };
}

export function dueIds(schedule: Schedule, now = new Date()): number[] {
  const today = localDay(now);
  return Object.keys(schedule)
    .map(Number)
    .filter((id) => schedule[id].due <= today)
    .sort(
      (a, b) =>
        schedule[a].due.localeCompare(schedule[b].due) ||
        schedule[a].level - schedule[b].level,
    );
}

export function nextReviewDate(
  schedule: Schedule,
  now = new Date(),
): string | undefined {
  const today = localDay(now);
  let first: string | undefined;
  for (const { due } of Object.values(schedule)) {
    if (due > today && (!first || due < first)) first = due;
  }
  return first;
}

export function formatReviewDate(day: string) {
  return new Date(day + "T12:00:00").toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
