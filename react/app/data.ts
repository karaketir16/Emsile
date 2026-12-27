import catalog from "../../assets/data/catalog.json";
import verb from "../../assets/data/verbs/nasara.json";
import book from "../../assets/data/ibare/bina.json";
import data from "../forms.json";
import lessons from "../lessons.json";
import {
  extraForms,
  verbs,
  regularForms,
  regularVerbs,
  nasaraForms,
} from "./verbs";
import { irregularForms, irregularVerbs } from "./irregular";
import { binaLessons } from "./bina";
export { verbs };
export type CatalogVerb = Pick<
  (typeof verbs)[number],
  | "id"
  | "root"
  | "bab"
  | "meaning"
  | "past"
  | "present"
  | "patternPast"
  | "patternPresent"
  | "passage"
> & { kind: string; explanation?: string };
export const verbCatalog: CatalogVerb[] = [
  ...verbs.map((v) => ({ ...v, kind: "Sahih-i sâlim" })),
  ...regularVerbs,
  ...irregularVerbs,
];
const verbIndex = new Map(verbCatalog.map((v) => [v.id, v]));
export const verbById = (id?: string) =>
  verbIndex.get(id ?? "") ?? verbCatalog[0];
export const babRoute = (v: CatalogVerb) => "bablar/" + verbs[v.bab - 1].id;
export const babLessons = [
  ...verbs.map((v) => ({
    id: v.id,
    number: v.bab,
    title: v.bab + ". bab",
    past: v.past,
    present: v.present,
    meaning: v.meaning,
    patternPast: v.patternPast,
    patternPresent: v.patternPresent,
    passage: v.passage,
  })),
  ...binaLessons,
];
export const lessonIds = [
  "baslangic",
  "muhtelife",
  ...data.categories.map((c) => c.id),
  ...babLessons.map((v) => "bablar/" + v.id),
];

export const { pronouns } = catalog;
export const entries = verb.muhtelifeEntries;
export const { categories, fields } = data;
export const { notes } = lessons;
export const rules: Record<
  string,
  { summary: string; text: string; passive: string | null }
> = lessons.rules;
export const legacyFormCount = data.forms.length;
// IDs persist in rounds and review schedules. Only append to this ordering.
export const forms = [
  ...nasaraForms,
  ...extraForms,
  ...regularForms,
  ...irregularForms,
].map((form, id) => ({
  ...form,
  id,
  arabic: form.arabic.normalize("NFKC"),
}));
export type Form = (typeof forms)[number];
export const passages = book.sections.flatMap((section) =>
  section.passages.map((path) => ({
    file: path.split("/").at(-1)!,
    section: section.title,
  })),
);
export { book };
export const categoryById = (id?: string) =>
  categories.find((c) => c.id === id) ?? categories[0];
const byVerb = new Map<string, Map<string, Map<string, Form[]>>>();
for (const form of forms) {
  const groups =
    byVerb.get(form.verb) ?? new Map<string, Map<string, Form[]>>();
  const voices = groups.get(form.category) ?? new Map<string, Form[]>();
  const items = voices.get(form.voice) ?? [];
  items.push(form);
  voices.set(form.voice, items);
  groups.set(form.category, voices);
  byVerb.set(form.verb, groups);
}
export function availableCategories(verb: string) {
  return categories.filter((c) => byVerb.get(verb)?.has(c.id));
}
export function group(category: string, voice?: string, verb = "nasara") {
  const all = byVerb.get(verb)?.get(category);
  const voices = Array.from(all?.keys() ?? []);
  const chosen = voices.find((v) => v === voice) ?? voices[0];
  return { voices, chosen, items: all?.get(chosen) ?? [] };
}
export function tableRoute(
  category: string,
  voice: string,
  cell: number,
  verb: string,
) {
  const path = ["cekimler", category, voice, cell].join("/");
  return verb === "nasara" ? path : path + "/" + verb;
}
export const labelVoice = (v: string) => (v === "malum" ? "Malum" : "Meçhul");
export const grammarLabel = (label: string) =>
  label.replace("(er.)", "(müz.)").replace("(kad.)", "(müen.)");
export function locationTitle(place: string) {
  const [page, id] = place.split("/");
  switch (page) {
    case "bablar":
      return babLessons.find((b) => b.id === id)?.title ?? "Binâ’nın 35 babı";
    case "dersler":
      if (id === "baslangic") return "İki fiille başla";
      return id === "muhtelife" ? "Emsile-i Muhtelife" : categoryById(id).title;
    case "ibare":
      return book.shortTitle;
    case "cekimler":
      return id === "zamirler" ? "Şahıs Zamirleri" : categoryById(id).title;
    case "pratik":
      return modes.find((m) => m.id === id)?.name ?? "Pratik";
    default:
      return "Emsile";
  }
}
export const modes = [
  {
    id: "secim",
    name: "Çoktan seçmeli",
    desc: "Arapçadan Türkçeye veya Türkçeden Arapçaya doğru karşılığı bul.",
  },
  {
    id: "eslestir",
    name: "Eşleştirme",
    desc: "24 sîgayı anlamları veya isimleriyle eşleştir.",
  },
  {
    id: "tablo",
    name: "Tabloyu doldur",
    desc: "Çekimleri seçerek veya sürükleyerek doğru hücrelere yerleştir.",
  },
  {
    id: "tekrar",
    name: "Yanlışlarım",
    desc: "Önceki sorularda zorlandığın çekimleri tekrar et.",
  },
  {
    id: "aralikli",
    name: "Aralıklı tekrar",
    desc: "Daha önce çalıştığın çekimleri zamanı geldiğinde yeniden hatırla.",
  },
];
