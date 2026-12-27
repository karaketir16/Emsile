import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type Word = {
  id: string;
  gloss: string;
  analysis: {
    fields: Record<string, string>;
    details?: { label: string; value: string }[];
  };
};
const read = (path: string) =>
  JSON.parse(readFileSync(resolve(__dirname, path), "utf8"));
const passages = [57, 58, 59, 60, 61].map((n) =>
  read(`../../assets/data/ibare/bina/passage_${n}.json`),
);
const words: Word[] = passages.flatMap((p) => p.tokens);
const word = (id: string) => words.find((w) => w.id === id)!;
const fields = (id: string) => word(id).analysis.fields;
const detail = (id: string, label: string) =>
  word(id).analysis.details?.find((d) => d.label === label)?.value;
const phrases = passages.flatMap((p) => p.phrases);
const phrase = (id: string) => phrases.find((p) => p.id === id);

test("Mu‘tel, mudâaf ve a‘lem kendi türetim kalıplarıyla gösterilir", () => {
  expect(fields("p57_t28").pattern).toBe("مُفْتَعِل");
  expect(fields("p57_t28").wordForm).toContain("İsm-i fâil");
  expect(detail("p57_t28", "İdğam")).toContain("مُعْتَلِلٌ");
  expect(fields("p59_t2")).toMatchObject({
    pattern: "مُفَاعَل",
    derivedFrom: "ضَاعَفَ يُضَاعِفُ",
  });
  expect(fields("p59_t2").wordForm).toContain("İsm-i mef‘ûl");
  expect(fields("p61_t65")).toMatchObject({ root: "ع ل م", pattern: "أَفْعَل" });
});

test("Sahih ve lefîf tanımları ile örneklerin karşılıkları tutarlıdır", () => {
  expect(passages[0].translation).toMatch(/^Bil ki/);
  expect(passages[0].notes[0].text).toContain("sâlim");
  for (const id of ["p57_g10_14", "p57_g32_36"])
    expect(phrase(id).explanation).toContain("öne alınmış haber");
  for (const id of ["p57_t42", "p58_t16"])
    expect(word(id).gloss).toBe("Söz verdi");
  expect(passages[1].translation).toContain("kökünde iki illet harfi");
  expect(fields("p58_t59").meaning).toContain("عَلَى قِسْمَيْنِ");
  expect([76, 78, 92].map((n) => fields(`p58_t${n}`).term)).toEqual([
    "Lefîf-i makrûn",
    "Lefîf",
    "Lefîf-i mefrûk",
  ]);
});

test("İdğamın şartı, hareke aktarımı ve ayrı okuma açıklanır", () => {
  for (const id of ["p59_t16", "p60_t41b"])
    expect(word(id).gloss).toBe("Harekesi");
  expect(word("p60_t38a").gloss).toBe("Harekeleriyle");
  for (const n of [15, 31, 58]) {
    expect(fields(`p60_t${n}`).role).toContain("يَكُونَ");
    expect(fields(`p60_t${n + 2}`).role).toContain("mansub haberi");
  }
  for (const id of ["p60_t38", "p60_t44"]) {
    expect(fields(id).pattern).toBe("يَفْعُلْ");
    expect(detail(id, "İdğam")).toContain("يَمْدُدْ");
  }
  expect(phrase("p60_g26_37").meaning).toContain("ilkinin harekeli");
  expect(fields("p60_t46").hiddenPronoun).toBeUndefined();
  expect(detail("p60_t46", "Fâil")).toContain("قَوْلُ");
  const parts = read("../content/word-parts.json");
  expect(parts.p60_t63[0].explanation).toContain("Harekeli fâil zamiri تُ");
});

test("Mehmûzun üç şart cümlesinde cevap ve kapanışın sınırı belirtilir", () => {
  for (const n of [15, 26, 37]) {
    expect(fields(`p61_t${n}`).irab).toContain("mahallen meczûm");
    const id = `p61_t${n + 5}`;
    expect(fields(id).irab).toContain("Şart fiili mâzi");
    expect(fields(id).hiddenPronoun).toBe("هُوَ");
    expect(detail(id, "Gizli nâib-i fâil")).toContain("هُوَ");
    expect(fields(`p61_t${n + 6}`).role).toContain("ikinci mef‘ûlü");
  }
  expect(phrase("p61_g62_65").tokenIds.at(-1)).toBe("p61_t66");
  expect(phrase("p61_g62_66").type).toBe("Kapanış");
  expect(phrase("p61_g62_66").explanation).toContain("النِّهَايَةُ ayrı");
});
