import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { binaLessons } from "../app/bina";

type Word = {
  id: string;
  arabic: string;
  printedArabic?: string;
  analysis: { fields: Record<string, string> };
};
function passage(number: number) {
  const file = resolve(
    __dirname,
    "../../assets/data/ibare/bina/passage_" + number + ".json",
  );
  const data = JSON.parse(readFileSync(file, "utf8")) as {
    tokens: Word[];
    orijinal_metin: string;
    translation: string;
    notes: { text: string }[];
  };
  function word(id: number) {
    const key = "p" + number + "_t" + id;
    const result = data.tokens.find((t) => t.id === key);
    if (!result) throw new Error(key);
    return result;
  }
  return { ...data, word };
}

// Matbu Binâ s. 13, 32. bab. Ders ve metin aynı hatayı taşıyabileceği
// için beklenen masdarlar bağımsız yazıldı.
test("32. babın masdarında vâv dammeli ve önceki harf sâkindir", () => {
  const p = passage(51);
  const lesson = binaLessons.find((b) => b.number === 32)!;
  expect(lesson.patternMasdars).toEqual(["تَفَعْوُلًا"]);
  expect(lesson.masdars).toEqual(["تَرَهْوُكًا"]);
  expect(p.word(5).arabic).toBe("تَفَعْوُلًا");
  expect(p.word(9).arabic).toBe("تَرَهْوُكًا");
  for (const id of [5, 9])
    expect(p.word(id).analysis.fields.pattern).toBe("تَفَعْوُل");
  for (const text of [p.orijinal_metin, p.translation]) {
    expect(text).toContain("تَفَعْوُلًا");
    expect(text).toContain("تَرَهْوُكًا");
  }
});

// Binâ s. 9, 13–15, her babın “بزيادة” açıklamasında belirtilen
// ilhâk harfi çıkarılınca geriye kalan asıl harfler.
test("Mülhakların kök sorularında ziyade harfler dışarıda kalır", () => {
  for (const [number, root, ids] of [
    [36, "ح ق ل", [8, 9, 10, 11, 27]],
    [48, "ج ل ب", [7, 8, 9, 32]],
    [49, "ج ر ب", [7, 8, 9, 28]],
    [50, "ش ط ن", [7, 8, 9, 28]],
    [51, "ر ه ك", [7, 8, 9, 28]],
    [52, "س ل ق", [7, 8, 9, 27]],
    [54, "ق ع س", [7, 8, 9, 38, 46]],
    [55, "س ل ق", [7, 8, 9, 31]],
  ] as const) {
    const p = passage(number);
    for (const id of ids) {
      const word = p.word(id);
      expect(word.analysis.fields.root, word.id).toBe(root);
    }
  }
  expect(passage(52).word(44).analysis.fields.root).toBe("ج ل ب");
  expect(passage(52).word(57).analysis.fields.root).toBe("د ح ر ج");
  expect(passage(36).word(9).analysis.fields.baseForm).toBe("حَوْقَلَ يُحَوْقِلُ");
});

// Lisânü’l-Arab, قعس. https://thenahwi.com/ar/text/bina/ (34. bab)
test("قَعِسَ okuyuşu ve baskıdaki قَعَسَ ayrı tutulur", () => {
  const p = passage(54);
  expect(p.word(38).arabic).toBe("قَعِسَ");
  expect(p.word(38).printedArabic).toBe("قَعَسَ");
  expect(p.orijinal_metin).toContain("قَعَسَ");
  expect(p.translation).toContain("قَعِسَ");
  expect(p.notes.some((n) => n.text.includes("قَعَسَ"))).toBe(true);
  for (const number of [54, 55])
    expect(passage(number).word(21).analysis.fields.role).toContain("الْهَمْزَةِ");
});

test("32. pasajda kânenin haberi ile merfû ismi ayırt edilir", () => {
  const { word } = passage(32);
  for (const id of [50, 66]) {
    expect(word(id).arabic).toBe("حُمْرَةٌ");
    expect(word(id).analysis.fields).toMatchObject({
      role: "كَانَ fiilinin ismi",
      irab: "Zamme ile merfû",
    });
  }
  expect(word(58).arabic).toBe("حُمْرَةً");
  expect(word(58).analysis.fields).toMatchObject({
    role: "كَانَ fiilinin haberi",
    irab: "Fetha ile mansub",
  });
});
