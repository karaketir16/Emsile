import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { binaLessons } from "../app/bina";

type Word = {
  id: string;
  arabic: string;
  printedArabic?: string;
  punctuation?: string;
  gloss: string;
  analysis: {
    fields?: Record<string, string>;
    details?: { label: string; value: string }[];
  };
};
type Passage = {
  order: number;
  orijinal_metin: string;
  translation: string;
  editorialCorrection?: string;
  tokens: Word[];
};

const passages = Array.from({ length: 61 }, (_, index) => {
  const file = resolve(
    __dirname,
    "../../assets/data/ibare/bina/passage_" + (index + 1) + ".json",
  );
  const raw = readFileSync(file, "utf8");
  return { raw, passage: JSON.parse(raw) as Passage };
});
const words = passages.flatMap(({ passage }) => passage.tokens);
const word = (id: string) => words.find((item) => item.id === id)!;

test("Baskı metni ve benzersiz JSON alanları 61 pasajda korunur", () => {
  // JSON.parse ikinci kez yazılan alanı sessizce ilk alanın üzerine yazar.
  const keyCount = (raw: string) => raw.match(/"(?:\\.|[^"\\])*"\s*:/g)?.length;
  for (const { raw, passage } of passages) {
    const label = "Pasaj " + passage.order;
    expect(keyCount(raw), label).toBe(keyCount(JSON.stringify(passage)));
    const printed = passage.tokens
      .map((t) => (t.printedArabic ?? t.arabic) + (t.punctuation ?? ""))
      .join(" ");
    expect(printed, label).toBe(passage.orijinal_metin);
    expect(raw, label).not.toMatch(/ihtilal|Onun mevzunu/i);
  }
});

test("Açık fâil, nâib-i fâil ve nâkıs fiilin ismi gizli zamir sayılmaz", () => {
  for (const { passage } of passages) {
    passage.tokens.forEach((t, index) => {
      const next = passage.tokens[index + 1]?.analysis.fields;
      const role = next?.role ?? next?.syntax ?? "";
      if (/fâil|fiilinin ismi/i.test(role)) {
        expect(t.analysis.fields?.hiddenPronoun, t.id).toBeUndefined();
      }
    });
  }
  for (const [label, count] of [
    ["Fâil", 35],
    ["Nâib-i fâil", 7],
    ["Nâkıs fiilin ismi", 13],
  ] as const) {
    const verbs = words.filter((t) =>
      t.analysis.details?.some((detail) => detail.label === label),
    );
    expect(verbs.length, label).toBeGreaterThanOrEqual(count);
    for (const verb of verbs) {
      expect(verb.analysis.fields?.hiddenPronoun, verb.id).toBeUndefined();
    }
  }
  for (const id of ["p60_t63", "p60_t65"]) {
    expect(word(id).analysis.fields?.hiddenPronoun).toBeUndefined();
    expect(word(id).analysis.fields?.pronoun).toContain("fâil");
  }
  expect(word("p2_t1").analysis.fields?.hiddenPronoun).toContain("أَنْتَ");
  expect(word("p59_t20").analysis.fields?.hiddenPronoun).toBe("هِيَ");
});

test("28. babda tashihli vezin ve matbu yazım ayrı tutulur", () => {
  const lesson = binaLessons.find((b) => b.number === 28)!;
  const passage = passages[45].passage;
  expect(lesson.passage).toBe(46);
  expect(lesson.patternPast).toBe("اِفْعَلَلَّ");
  expect(lesson.patternMasdars).toEqual(["اِفْعِلْلَالًا"]);
  expect(word("p46_t3").printedArabic).toBe("اِفْعَلَّلَ");
  expect(word("p46_t5").printedArabic).toBe("اِفْعِلَّالًا");
  for (const id of ["p46_t3", "p46_t7", "p46_t44"]) {
    expect(word(id).analysis.fields?.pattern).toBe(lesson.patternPast);
  }
  expect(passage.editorialCorrection).toBe(
    [lesson.patternPast, lesson.patternPresent, ...lesson.patternMasdars].join(
      " ",
    ),
  );
  expect(passage.translation).toContain(passage.editorialCorrection!);
  expect(passage.translation).toContain("hafifçe");
  expect(passage.translation).toContain("iyice");
});

test("Kırık mana, örnek cümle ve kelime tahlili birbiriyle uyumludur", () => {
  const translation = passages[18].passage.translation;
  expect(translation).toContain("çok sayıda deve telef oldu");
  expect(translation).toContain("birçok kapıyı");
  expect(word("p19_t17").gloss).toContain("telef oldu");
  expect(word("p52_t24").analysis.fields?.root).toBe("ب ن ي");
  expect(word("p52_t25").analysis.fields?.root).toBe("ل ز م");
  expect(word("p52_t26").analysis.fields?.root).toBe("ن ح و");
  expect(word("p61_t50").arabic).toBe("السَّبْعَةُ");
  const examples = words.filter((t) => t.arabic === "مَوْزُونُهُ");
  expect(examples).toHaveLength(35);
  for (const t of examples) expect(t.gloss).toContain("örnek");
  for (const t of words.filter((t) => t.arabic === "أَنْ")) {
    expect(
      t.analysis.details?.some((d) => d.value.includes("أَنْ يَكُونَ")),
      t.id,
    ).toBe(true);
  }
});
