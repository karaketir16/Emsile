import { categories, lessonIds, passages, verbCatalog, group } from "./data";

const storage = "emsile:learning:1";
export const tracks = ["Temel", "Sarf", "İbare"] as const;
export type Track = (typeof tracks)[number];
export type StudyDay = {
  total: number;
  correct: number;
  study: string;
  topics: string[];
};
export type LearningData = {
  track: Track;
  days: Record<string, StudyDay>;
  // Oldest first. Keep at most 20 first answers for each skill.
  results: Record<string, string>;
  drills?: Record<string, boolean>;
};
export const labels: Record<string, string> = {
  "practice:starter": "İki fiille başla",
  "practice:eslestir": "Sîga eşleştirme",
  "practice:tablo": "Çekim tablosu",
  "word:root": "Kök bulma",
  "word:vowels": "Harekeleme",
  "word:gloss": "Kelime anlamı",
  "word:pattern": "Vezin bulma",
  "grammar:irab": "İ‘rab",
  "grammar:terkip": "Terkip",
  "grammar:mahfuzat": "Mahfuzat",
  "lab:ilal": "Laboratuvar · İ‘lâl",
  "lab:hazif": "Laboratuvar · Hazif",
  "lab:ibdal": "Laboratuvar · İbdâl",
  "lab:idgam": "Laboratuvar · İdğam",
  "lab:kalip": "Laboratuvar · Kalıba yerleştirme",
};
export function validTopic(topic: string) {
  if (Object.hasOwn(labels, topic)) return true;
  const [kind, id, voice, verb, ...extra] = topic.split(":");
  return (
    kind === "form" &&
    !extra.length &&
    categories.some((c) => c.id === id) &&
    verbCatalog.some((v) => v.id === verb) &&
    group(id, voice, verb).voices.includes(voice)
  );
}
const studies = new Set([
  "",
  ...lessonIds.map((id) => (id.includes("/") ? id : "dersler/" + id)),
  ...passages.map((_, i) => "ibare/" + (i + 1)),
]);
function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function count(v: unknown): v is number {
  return typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
}
export function isLearningData(value: unknown): value is LearningData {
  if (
    object(value) &&
    value.drills !== undefined &&
    (!object(value.drills) ||
      !Object.entries(value.drills).every(
        ([k, v]) =>
          /^(irab|terkip)\/([1-9]|[1-5][0-9]|6[01])$/.test(k) &&
          typeof v === "boolean",
      ))
  )
    return false;
  if (
    !object(value) ||
    !tracks.some((t) => t === value.track) ||
    !object(value.results) ||
    !object(value.days)
  )
    return false;
  return (
    Object.entries(value.results).every(
      ([key, results]) =>
        validTopic(key) &&
        typeof results === "string" &&
        /^[01]{1,20}$/.test(results),
    ) &&
    Object.entries(value.days).every(
      ([date, d]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        object(d) &&
        count(d.total) &&
        count(d.correct) &&
        d.correct <= d.total &&
        typeof d.study === "string" &&
        studies.has(d.study) &&
        Array.isArray(d.topics) &&
        d.topics.every((t) => typeof t === "string" && validTopic(t)),
    )
  );
}
export function dayKey(now = new Date()) {
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}
export function emptyDay(): StudyDay {
  return { total: 0, correct: 0, study: "", topics: [] };
}
export function emptyLearning(): LearningData {
  return { track: "Temel", days: {}, results: {} };
}
let temporary: LearningData | undefined;
export function learningUnavailable() {
  return !!temporary;
}
export function loadLearning() {
  if (temporary) return temporary;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storage) ?? "null");
    if (isLearningData(saved)) return saved;
  } catch {}
  return emptyLearning();
}
export function saveLearning(data: LearningData) {
  try {
    localStorage.setItem(storage, JSON.stringify(data));
    temporary = undefined;
  } catch {
    temporary = data;
  }
}
function today() {
  const data = loadLearning();
  const key = dayKey();
  const day = (data.days[key] ??= emptyDay());
  for (const old of Object.keys(data.days).sort().slice(0, -28))
    delete data.days[old];
  return { data, day };
}
export function recordAttempt(topic: string, correct: boolean, drill?: string) {
  if (!validTopic(topic)) return;
  const { data, day } = today();
  day.total++;
  day.correct += Number(correct);
  if (drill) (data.drills ??= {})[drill] = correct;
  if (!day.topics.includes(topic)) day.topics.push(topic);
  data.results[topic] = ((data.results[topic] ?? "") + Number(correct)).slice(
    -20,
  );
  saveLearning(data);
}
export function recordStudy(route: string) {
  if (!studies.has(route)) return;
  const { data, day } = today();
  if (!day.study) day.study = route;
  saveLearning(data);
}
