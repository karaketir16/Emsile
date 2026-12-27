import { expect, test } from "@playwright/test";
import { verbs, regularVerbs, regularForms } from "../app/verbs";

test("87 yeni sahih fiilde kök, bab, çatı ve şahıslar tutarlıdır", () => {
  const all = [...verbs, ...regularVerbs];
  expect(regularVerbs).toHaveLength(87);
  expect(new Set(all.map((v) => v.root)).size).toBe(all.length);
  expect(new Set(all.map((v) => v.id)).size).toBe(all.length);
  expect(regularForms).toHaveLength(15944);
  for (const v of regularVerbs) {
    const radicals = v.root.split(" ");
    expect(new Set(radicals).size).toBe(3);
    expect(v.root).not.toMatch(/[ءأإؤئآاويى]/u);
    const rows = regularForms.filter((f) => f.verb === v.id);
    expect(rows).toHaveLength(v.passive ? 252 : 122);
    expect(rows.some((f) => f.voice === "mechul")).toBe(Boolean(v.passive));
    expect(
      new Set(
        rows.map((f) =>
          [f.category, f.voice, f.person, f.number, f.gender].join("/"),
        ),
      ).size,
    ).toBe(rows.length);
    for (const [category, example] of [
      ["mazi", v.past],
      ["muzari", v.present],
    ]) {
      const active = rows.filter(
        (f) => f.category === category && f.voice === "malum",
      );
      expect(active).toHaveLength(14);
      expect(active[0].arabic).toBe(example);
    }
  }
});

test("Sahih fiillerde harekeler, kaynaşma ve Türkçe ekler", () => {
  const examples = [
    ["kataba", "كَتَبْنَا", "Biz yazdık."],
    ["kataba", "تُكْتَبُونَ", "Siz (erkek) yazılıyorsunuz."],
    ["kataba", "اُكْتُبْ", "Sen (erkek) yaz."],
    ["sakata", "سَكَتُّ", "Ben sustum."],
    ["dahika", "لَمْ يَضْحَكُوا", "Onlar (erkek) gülmediler."],
    ["dhahaba", "اِذْهَبُوا", "Siz (erkek) gidin."],
    ["talaba", "اُطْلُبُوا", "Siz (erkek) isteyin."],
    ["hamala", "لَنْ نَحْمِلَ", "Biz asla taşımayacağız."],
    ["qanita", "يَقْنِطُ", "O (erkek) ümitsizliğe düşüyor."],
  ];
  for (const [id, arabic, meaning] of examples) {
    expect(
      regularForms.some(
        (f) =>
          f.verb === id &&
          f.arabic === arabic.normalize("NFKC") &&
          f.meaning === meaning,
      ),
      arabic,
    ).toBe(true);
  }
});
