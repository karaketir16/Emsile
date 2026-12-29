import { entries, forms, lessonIds, modes, passages, pronouns } from "./data";
import { isLearningData, learningUnavailable } from "./learning";
import { restoreSchedule } from "./schedule";
import type { Progress } from "./progress";

const keys = {
  progress: "emsile:progress:1",
  notebook: "emsile:notebook:1",
  wordReview: "emsile:word-review:1",
  learning: "emsile:learning:1",
  reader: "emsile:reader:1",
  theme: "emsile:theme",
};
const transient = [
  "emsile:text-round:1",
  "emsile:ibare-round:1",
  "emsile:memory:1",
  "emsile:sarf-round:1",
];
const fields = Object.keys(keys) as (keyof typeof keys)[];
export const maxBytes = 20 * 1024 * 1024;
const text = (x: unknown): x is string => typeof x === "string";
const count = (x: unknown): x is number =>
  typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
const passage = (x: unknown) => count(x) && x > 0 && x <= passages.length;
const form = (x: unknown) => count(x) && x < forms.length;
const place = (x: unknown) => text(x) && /^[\w/-]*$/.test(x);
function record(x: unknown, allowed?: string[]): x is Record<string, unknown> {
  return (
    !!x &&
    typeof x === "object" &&
    !Array.isArray(x) &&
    (!allowed || Object.keys(x).every((k) => allowed.includes(k)))
  );
}
function token(x: unknown) {
  const m = text(x) && /^p([1-9]\d*)_t\d+[a-z]*$/.exec(x);
  return !!m && passage(Number(m[1]));
}
function notebook(x: unknown) {
  return (
    record(x, ["words", "notes"]) &&
    record(x.notes) &&
    Object.entries(x.notes).every(
      ([n, v]) => String(Number(n)) === n && passage(Number(n)) && text(v),
    ) &&
    Array.isArray(x.words) &&
    x.words.every(
      (w) =>
        record(w, [
          "id",
          "passage",
          "arabic",
          "gloss",
          "note",
          "root",
          "kind",
          "pattern",
          "status",
        ]) &&
        passage(w.passage) &&
        text(w.id) &&
        token(w.id) &&
        w.id.startsWith("p" + w.passage + "_") &&
        text(w.arabic) &&
        text(w.gloss) &&
        text(w.note) &&
        [w.root, w.kind, w.pattern].every((v) => v === undefined || text(v)) &&
        text(w.status) &&
        ["Öğreniyorum", "Zorlanıyorum", "Öğrendim"].includes(w.status),
    )
  );
}
function schedule(x: unknown, words = false) {
  return (
    record(x) &&
    Object.entries(x).every(([id, card]) => {
      if (
        !record(card, words ? ["level", "due", "mode"] : ["level", "due"]) ||
        !text(card.due) ||
        !restoreSchedule({ 0: card })[0]
      )
        return false;
      if (!words) return String(Number(id)) === id && form(Number(id));
      const word = id.split(":")[0];
      return (
        token(word) &&
        text(card.mode) &&
        ["vowels", "pattern", "root", "gloss"].includes(card.mode) &&
        (id === word || id === word + ":" + card.mode)
      );
    })
  );
}

function round(x: unknown) {
  if (
    !record(x, [
      "mode",
      "title",
      "verb",
      "category",
      "voice",
      "returnTo",
      "matchType",
      "questionVersion",
      "questions",
      "answered",
      "wrongAnswer",
      "order",
      "cursor",
      "answers",
      "errors",
      "placed",
      "missedSlots",
      "mismatch",
    ])
  )
    return false;
  const { mode, order, answers, cursor, placed, questions } = x;
  if (
    !modes.some((m) => m.id === mode) ||
    !place(x.returnTo) ||
    ![x.category, x.voice, x.title, x.matchType].every(text) ||
    (x.verb !== undefined && !text(x.verb)) ||
    (x.answered !== undefined && typeof x.answered !== "boolean") ||
    (x.wrongAnswer !== undefined && !text(x.wrongAnswer)) ||
    (x.questionVersion !== undefined && !count(x.questionVersion)) ||
    !count(x.errors) ||
    !count(cursor) ||
    !Array.isArray(order) ||
    !order.length ||
    !Array.isArray(answers) ||
    !Array.isArray(questions) ||
    !record(placed)
  )
    return false;
  const matching = mode === "eslestir";
  const table = mode === "tablo";
  const slot = (i: unknown) => count(i) && i < order.length;
  if (
    x.mismatch !== undefined &&
    (!(matching || table) ||
      !Array.isArray(x.mismatch) ||
      x.mismatch.length !== 2 ||
      !x.mismatch.every(slot))
  )
    return false;
  if (
    x.missedSlots !== undefined &&
    (!(matching || table) ||
      !Array.isArray(x.missedSlots) ||
      !x.missedSlots.every(slot))
  )
    return false;
  const pronoun = table && x.category === "zamirler";
  const start = pronoun ? forms.length : 0;
  const end = matching
    ? entries.length
    : forms.length +
      (pronoun
        ? pronouns.filter((p) => p.person !== "first" || p.number !== "dual")
            .length
        : 0);
  const ids = new Set(order);
  if (
    ids.size !== order.length ||
    !order.every((i) => count(i) && i >= start && i < end) ||
    !answers.every((i) => ids.has(i)) ||
    new Set(answers).size !== answers.length ||
    !Object.entries(placed).every(
      ([k, v]) => String(Number(k)) === k && ids.has(Number(k)) && ids.has(v),
    )
  )
    return false;
  if (matching) {
    const current = order.slice(cursor, cursor + 5);
    return (
      !questions.length &&
      cursor % 5 === 0 &&
      cursor <= order.length + 4 &&
      answers.length === current.length &&
      answers.every((n) => current.includes(n)) &&
      order.every((n, i) =>
        i < cursor
          ? placed[n] === n
          : placed[n] === undefined || (i < cursor + 5 && placed[n] === n),
      )
    );
  }
  if (table)
    return (
      !questions.length &&
      cursor === 0 &&
      new Set(Object.values(placed)).size === Object.keys(placed).length
    );
  return (
    !Object.keys(placed).length &&
    questions.length > 0 &&
    questions.length <= Math.min(order.length, 10) &&
    cursor <= questions.length &&
    questions.every(
      (q, i) =>
        record(q, ["prompt", "options", "answer", "arabic", "formId"]) &&
        ids.has(q.formId === undefined ? order[i] : q.formId) &&
        text(q.prompt) &&
        typeof q.arabic === "boolean" &&
        Array.isArray(q.options) &&
        q.options.length >= 2 &&
        q.options.length <= 5 &&
        q.options.every(text) &&
        text(q.answer) &&
        q.options.includes(q.answer),
    )
  );
}
function progress(x: unknown): x is Progress {
  return (
    record(x, [
      "formCount",
      "starterStep",
      "schedule",
      "round",
      "last",
      "lessons",
      "read",
      "correct",
      "attempts",
      "saved",
      "review",
    ]) &&
    x.formCount === forms.length &&
    count(x.starterStep) &&
    x.starterStep <= 3 &&
    schedule(x.schedule) &&
    (x.round === undefined || round(x.round)) &&
    place(x.last) &&
    count(x.correct) &&
    count(x.attempts) &&
    x.correct <= x.attempts &&
    Array.isArray(x.lessons) &&
    x.lessons.every((id) => lessonIds.includes(id)) &&
    Array.isArray(x.read) &&
    x.read.every(passage) &&
    Array.isArray(x.saved) &&
    x.saved.every(place) &&
    Array.isArray(x.review) &&
    x.review.every(form)
  );
}
function reader(x: unknown) {
  return (
    record(x, ["vowels", "gloss", "translation", "scale"]) &&
    [x.vowels, x.gloss, x.translation].every((v) => typeof v === "boolean") &&
    typeof x.scale === "number" &&
    [0.85, 1, 1.15, 1.3, 1.45].includes(x.scale)
  );
}
function learning(x: unknown) {
  return (
    record(x, ["track", "days", "results", "drills"]) &&
    isLearningData(x) &&
    Object.entries(x.days).every(
      ([date, day]) =>
        record(day, ["total", "correct", "study", "topics"]) &&
        day.topics.length <= day.total &&
        new Date(date + "T00:00:00Z").toISOString().slice(0, 10) === date,
    )
  );
}
export function parseBackup(raw: string) {
  const file: unknown = JSON.parse(raw);
  if (
    !record(file, ["app", "version", "created", "data"]) ||
    file.app !== "Emsile" ||
    file.version !== 1 ||
    !text(file.created) ||
    new Date(file.created).toISOString() !== file.created ||
    !record(file.data, fields) ||
    Object.keys(file.data).length !== fields.length
  )
    throw Error();
  const data = file.data;
  if (
    !progress(data.progress) ||
    (data.notebook !== null && !notebook(data.notebook)) ||
    (data.wordReview !== null && !schedule(data.wordReview, true)) ||
    (data.learning !== null && !learning(data.learning)) ||
    (data.reader !== null && !reader(data.reader)) ||
    (data.theme !== null &&
      !(text(data.theme) && ["light", "dark", "sepia"].includes(data.theme)))
  )
    throw Error();
  const book = data.notebook as {
    words: unknown[];
    notes: Record<string, string>;
  } | null;
  return {
    data,
    created: file.created,
    lessons: data.progress.lessons.length,
    read: data.progress.read.length,
    words: book?.words.length ?? 0,
    notes: Object.keys(book?.notes ?? {}).length,
    cards:
      Object.keys(data.progress.schedule).length +
      Object.keys(data.wordReview ?? {}).length,
  };
}

export function exportBackup() {
  if (learningUnavailable()) throw Error();
  const data = Object.fromEntries(
    fields.map((field) => {
      const raw = localStorage.getItem(keys[field]);
      return [field, raw === null || field === "theme" ? raw : JSON.parse(raw)];
    }),
  );
  const created = new Date().toISOString();
  const raw = JSON.stringify({ app: "Emsile", version: 1, created, data });
  parseBackup(raw);
  const blob = new Blob([raw], { type: "application/json" });
  if (blob.size > maxBytes) throw Error();
  return { blob, created };
}

export function restoreBackup({ data }: ReturnType<typeof parseBackup>) {
  const next = new Map<string, string | null>();
  for (const field of fields) {
    const value = data[field];
    next.set(
      keys[field],
      value === null
        ? null
        : field === "theme"
          ? String(value)
          : JSON.stringify(value),
    );
  }
  for (const key of transient) next.set(key, null);
  const changes = Array.from(next, ([key, value]) => {
    const old = localStorage.getItem(key);
    return {
      key,
      value,
      old,
      delta: (value?.length ?? 0) - (old?.length ?? 0),
    };
  })
    .filter((c) => c.old !== c.value)
    .sort((a, b) => a.delta - b.delta);
  const write = (key: string, value: string | null) =>
    value === null
      ? localStorage.removeItem(key)
      : localStorage.setItem(key, value);
  // Shrink first so restoring a same-sized backup also works near quota.
  const applied: typeof changes = [];
  try {
    for (const c of changes) {
      write(c.key, c.value);
      applied.push(c);
    }
  } catch {
    let failed = false;
    for (const c of applied.reverse()) {
      try {
        write(c.key, c.old);
      } catch {
        failed = true;
      }
    }
    if (failed) return false;
    throw Error();
  }
  return true;
}
