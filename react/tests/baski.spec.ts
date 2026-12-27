import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type Word = {
  id: string;
  arabic: string;
  printedArabic?: string;
  analysis: { fields: Record<string, string> };
};

function readPassage(n: number) {
  const file = resolve(
    __dirname,
    "../../assets/data/ibare/bina/passage_" + n + ".json",
  );
  const passage = JSON.parse(readFileSync(file, "utf8")) as {
    tokens: Word[];
    orijinal_metin: string;
  };
  const word = (id: number | string) =>
    passage.tokens.find((w) => w.id === "p" + n + "_t" + id)!;
  return { ...passage, word };
}

// The expected words come from the page images, not from the exported study text.
test("Binâ s. 4 ve 7 · Baskıdaki hareke ile öğretim tercihi ayrılır", () => {
  const camel = readPassage(19).word(18);
  expect(camel.printedArabic).toBe("الإبلَ");
  expect(camel.arabic).toBe("الْإِبِلُ");
  expect(camel.analysis.fields.role).toBe("Fâil");
  const { word } = readPassage(29);
  expect(word(44).arabic).toBe("اِسْتَغْفَرَ");
  expect(word(47).printedArabic).toBe("اطلب");
  expect(word(47).arabic).toBe("اُطْلُبْ");
});

test("Binâ s. 10–11 · قال, mülhak kökleri ve sonraki vezne geçiş", () => {
  for (const [n, root] of [
    [37, "ب ط ر"],
    [38, "ج ه ر"],
    [39, "ع ث ر"],
    [40, "ج ل ب"],
    [41, "س ل ق"],
  ] as const) {
    const { tokens, word, orijinal_metin } = readPassage(n);
    expect(orijinal_metin).toMatch(/^قال الباب /);
    expect(tokens[0].arabic).toBe("قَالَ");
    expect(tokens[1]).toBe(word(1));
    for (const id of [8, 9, 10, 11])
      expect(word(id).analysis.fields.root).toBe(root);
  }
  const next = readPassage(43);
  expect(readPassage(42).orijinal_metin + " " + next.orijinal_metin).toContain(
    "وهو باب واحد ووزنه تَفَعْلَلَ",
  );
  expect(next.tokens[0].arabic).toBe("وَوَزْنُهُ");
  expect(next.tokens[1]).toBe(next.word(3));
});

test("Binâ s. 17–18 · İki idğam şartı, ikinci الأقسام ve beyit", () => {
  const { tokens, word } = readPassage(60);
  for (const id of [29, 56]) {
    const index = tokens.indexOf(word(id));
    expect(tokens.slice(index, index + 4).map((w) => w.arabic)).toEqual([
      "الْأَوَّلُ",
      "مِنَ",
      "الْمُتَجَانِسَيْنِ",
      "مُتَحَرِّكًا",
    ]);
    expect(word(id + "b").analysis.fields.irab).toContain("yâ ile mecrûr");
  }
  const end = readPassage(61);
  expect(end.orijinal_metin).toContain(
    "لهذه الأقسامِ: الأقسامُ السبعةُ يجمعها هذا البيتُ",
  );
  expect(end.word(49).analysis.fields.irab).toContain("Kesra");
  expect(end.word("49a").analysis.fields.irab).toContain("Zamme");
  expect(end.word(50).analysis.fields.irab).toContain("Zamme");
  expect(end.word(47).analysis.fields.hiddenPronoun).toBeUndefined();
  expect(end.word(58).arabic).toBe("مُضَاعَفْ");
  expect(end.word(62).arabic).toBe("أَجْوَفْ");
});
