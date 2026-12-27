import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function read(path: string) {
  return JSON.parse(readFileSync(resolve(__dirname, path), "utf8"));
}

const passages = [50, 51, 52, 53, 54, 55, 56].map((n) =>
  read(`../../assets/data/ibare/bina/passage_${n}.json`),
);
const entries = Object.fromEntries(
  passages.flatMap(({ tokens, phrases }) =>
    [...tokens, ...phrases].map((entry) => [entry.id, entry]),
  ),
);
const fields = (id: string) => entries[id].analysis.fields;

test("Mülhak babların alâmetleri ziyadelerin yerini gösterir", () => {
  for (const [id, pattern] of Object.entries({
    p50_g10_24: /başına tâ.*birinci ve ikinci.*yâ/,
    p51_g10_24: /başına tâ.*ikinci ve üçüncü.*vâv/,
    p52_g10_23: /başına tâ.*sonuna yâ/,
    p54_g10_32: /hemze.*nûn.*tekrar/,
    p55_g10_26: /hemze.*nûn.*sonuna yâ/,
  }))
    expect(entries[id].meaning).toMatch(pattern);
  for (const id of ["p50_g25_26", "p51_g25_26", "p52_g24_25", "p55_g27_28"])
    expect(entries[id].meaning).toMatch(/bab.*geçişsiz/);
  for (const n of [52, 55])
    for (const t of [7, 8, 9, n === 52 ? 27 : 31])
      expect(entries[`p${n}_t${t}`].gloss).toMatch(/^Sırtüstü /);
});

test("İlhâk açıklamasında çekim, zamirler ve parçalar uyumludur", () => {
  const parts = read("../content/word-parts.json");
  expect(fields("p52_t40a")).toMatchObject({
    pattern: "تَفْعُلُ",
    hiddenPronoun: "هِيَ",
    role: expect.stringContaining("حَقِيقَةَ"),
  });
  expect(fields("p52_t39").role).toContain("bedel");
  expect(parts.p52_t54.map((part: { arabic: string }) => part.arabic)).toEqual([
    "كَ",
    "مَا",
  ]);
  expect(parts.p52_t54[1].label).toContain("masdariyye");
  expect(parts.p52_t72[1].explanation).toContain("مَا");
  expect(entries.p52_t58.analysis.kind).toContain("enne");
  expect(fields("p53_t5").role).toContain("Mübtedâ");
  expect(parts.p53_t5[1].explanation).toContain("Tesniyeye mülhak");
  expect(entries.p54_g36_44.type).toContain("Gerekçe");
  expect(entries.p54_g45_53.explanation).toContain("إِذَا");
});

test("Sekizli tasnif vezni, sayı türünü ve mücerred örnekleri ayırır", () => {
  expect(passages[6].translation).toMatch(/^Sonra bil ki/);
  expect(fields("p56_t5").pattern).toBe("مُنْفَعِل");
  expect(fields("p56_t68")).toMatchObject({
    numberType: "Asıl sayı",
    wordForm: "Asıl sayı, marife",
  });
  expect(fields("p56_t12").term).toMatch(/aslî.*muzâaf/);
  expect(entries.p56_t21.gloss).toContain("Vaat etti");
  expect(entries.p56_g20_21.meaning).toContain("va‘ade");
  expect(entries.p56_t35.gloss).toMatch(/^Tehdit etti/);
  for (const n of [15, 22, 28, 36, 42, 49, 56])
    expect(entries[`p56_t${n}`].gloss).toBe("Ya da");
  expect(entries.p56_g42_48.meaning).toContain("rubâî mücerred gayr-i sâlim");
});
