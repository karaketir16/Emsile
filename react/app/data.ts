import catalog from "../../assets/data/catalog.json";
import verb from "../../assets/data/verbs/nasara.json";
import book from "../../assets/data/ibare/bina.json";
import data from "../forms.json";
import lessons from "../lessons.json";
import { extraForms, verbs } from "./verbs";
export { verbs };
export const verbById = (id?: string) =>
  verbs.find((v) => v.id === id) ?? verbs[0];
export const lessonIds = [
  "muhtelife",
  ...data.categories.map((c) => c.id),
  ...verbs.map((v) => "bablar/" + v.id),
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
// Form IDs are persisted in saved rounds. Append new verb groups after the original 339.
export const forms = [
  ...data.forms.map((f) => ({ ...f, verb: "nasara" })),
  ...extraForms,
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
const byVerb = new Map(
  verbs.map((v) => [v.id, forms.filter((f) => f.verb === v.id)]),
);
export function availableCategories(verb: string) {
  const collection = byVerb.get(verb) ?? [];
  return categories.filter((c) => collection.some((f) => f.category === c.id));
}
export function group(category: string, voice?: string, verb = "nasara") {
  const all = (byVerb.get(verb) ?? []).filter((f) => f.category === category);
  const voices = Array.from(new Set(all.map((f) => f.voice)));
  const chosen = voices.find((v) => v === voice) ?? voices[0];
  return { voices, chosen, items: all.filter((f) => f.voice === chosen) };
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
export function locationTitle(place: string) {
  const [page, id] = place.split("/");
  switch (page) {
    case "bablar":
      return id ? verbById(id).bab + ". Bab" : "Altı bab";
    case "dersler":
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
