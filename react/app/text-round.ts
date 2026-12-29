import { passages } from "./data";
import { restoreSchedule, type Schedule } from "./schedule";

const key = "emsile:text-round:1";
export const modeKeys = ["vowels", "root", "pattern", "gloss"] as const;
export type Mode = (typeof modeKeys)[number];
export type ResponseState = {
  wrong?: string;
  card?: Schedule[number];
  done?: "shown" | "correct";
  placed?: string[];
  active?: number;
};
export type Round<T> = {
  questions: T[];
  step: number;
  missed: number[];
  response: ResponseState;
};
type SavedQuestion = {
  id: string;
  mode: Mode;
  choices: string[];
  solution: string;
};
type Saved = Round<SavedQuestion> & { version: 1; source: string };

export function saveRound(value?: Saved) {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function readRound(): Saved | undefined {
  try {
    const saved: Saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (saved?.version !== 1) return;
    const { source, questions, step, missed, response } = saved;
    if (
      typeof source !== "string" ||
      !(
        ["all", "defter", "tekrar"].includes(source) ||
        modeKeys.some((m) => source === "mod-" + m) ||
        passages.some((_, i) => source === String(i + 1))
      )
    )
      return;
    if (
      !Array.isArray(questions) ||
      !questions.length ||
      questions.length > 5 ||
      !Number.isInteger(step) ||
      step < 0 ||
      step >= questions.length ||
      !questions.every(
        (q) =>
          q &&
          modeKeys.includes(q.mode) &&
          typeof q.id === "string" &&
          typeof q.solution === "string" &&
          Array.isArray(q.choices) &&
          q.choices.length <= 4 &&
          q.choices.every((c) => typeof c === "string" && c.length > 0) &&
          (q.mode === "vowels"
            ? !q.choices.length
            : q.choices.includes(q.solution)),
      ) ||
      new Set(questions.map((q) => q.id + ":" + q.mode)).size !==
        questions.length ||
      !Array.isArray(missed) ||
      !missed.every((i) => Number.isInteger(i) && i >= 0 && i <= step) ||
      new Set(missed).size !== missed.length ||
      !response ||
      typeof response !== "object" ||
      Array.isArray(response)
    )
      return;
    const { card, wrong, done, placed, active } = response;
    if (
      (card !== undefined && !restoreSchedule({ 0: card })[0]) ||
      (wrong !== undefined && (typeof wrong !== "string" || !wrong)) ||
      (done !== undefined && done !== "shown" && done !== "correct") ||
      Boolean(card) !== Boolean(wrong || done) ||
      Boolean(wrong) !== missed.includes(step) ||
      (done === "shown" && !wrong) ||
      (placed !== undefined &&
        (!Array.isArray(placed) ||
          !placed.every((m) => typeof m === "string" && /^ّ?[ً-ْ]?$/u.test(m)))) ||
      (active !== undefined && (!Number.isInteger(active) || active < 0))
    )
      return;
    return saved;
  } catch {
    return;
  }
}

export function textRoundHref() {
  const saved = readRound();
  if (saved)
    return saved.source === "all" ? "#metin" : "#metin/" + saved.source;
}
