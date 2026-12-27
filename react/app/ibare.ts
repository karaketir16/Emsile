import { binaLessons } from "./bina";
import { verbCatalog, group, tableRoute, babRoute } from "./data";

export type Phrase = {
  id: string;
  tokenIds: string[];
  type: string;
  meaning: string;
  explanation: string;
  parentId?: string;
};
type Word = {
  arabic: string;
  analysis: { kind: string; fields?: Record<string, string> };
};

// These two repeated words now occur only in the preceding passage.
export function currentToken(id: string) {
  return id === "p43_t1" ? "p42_t14" : id === "p43_t2" ? "p42_t15" : id;
}
export function currentPlace(route: string) {
  const match = /^ibare\/43\/(p43_t[12])$/.exec(route);
  return match ? "ibare/42/" + currentToken(match[1]) : route;
}

const normalize = (s: string) => s.normalize("NFKC").replace(/^اِ/, "ا");
export function wordLinks({ arabic, analysis }: Word) {
  const { root, conjugation, pattern } = analysis.fields ?? {};
  if (!conjugation || !root) return;
  // Only remove a conjunction when the analysis actually identifies it.
  const word = normalize(
    /bağlaç/i.test(analysis.kind) ? arabic.replace(/^[وف]َ/, "") : arabic,
  );
  const match = binaLessons.find((b) =>
    [b.past, b.present].some((a) => normalize(a) === word),
  );
  // A template shared by several mulhaq verbs cannot identify a lesson alone.
  const patterns = pattern
    ? binaLessons.filter((b) =>
        [b.patternPast, b.patternPresent].some(
          (a) => normalize(a) === normalize(pattern),
        ),
      )
    : [];
  const lesson = match ?? (patterns.length === 1 ? patterns[0] : undefined);
  if (lesson)
    return {
      number: lesson.number,
      bab: "bablar/" + lesson.id,
      table: undefined,
    };
  const verb = verbCatalog.find((v) => v.root === root);
  if (!verb) return;
  const voice = /meçh/i.test(conjugation) ? "mechul" : "malum";
  for (const category of ["mazi", "muzari", "emrHazir"]) {
    const { items, chosen } = group(category, voice, verb.id);
    if (chosen !== voice) continue;
    const matches = items.filter((f) => normalize(f.arabic) === word);
    if (!matches.length) continue;
    return {
      number: verb.bab,
      bab: babRoute(verb),
      table:
        matches.length === 1
          ? tableRoute(category, voice, items.indexOf(matches[0]), verb.id)
          : undefined,
    };
  }
}

// First page of each passage in the 18-page classroom edition.
const pageStarts = [
  1, 8, 14, 20, 24, 27, 30, 33, 37, 41, 44, 48, 52, 55, 57, 60,
];
export function sourcePage(passage: number) {
  return 1 + pageStarts.filter((start) => start <= passage).length;
}
