import { expect, test } from "@playwright/test";
import { irregularForms, irregularVerbs } from "../app/irregular";

test("Yedi özel kökün iki malum tablosunda da 14 şahıs bulunur", () => {
  const expected = [
    ["akhadha", 1, "أَخَذَ", "يَأْخُذُ"],
    ["madda", 1, "مَدَّ", "يَمُدُّ"],
    ["waada", 2, "وَعَدَ", "يَعِدُ"],
    ["qala", 1, "قَالَ", "يَقُولُ"],
    ["rama", 2, "رَمَى", "يَرْمِي"],
    ["waqa", 2, "وَقَى", "يَقِي"],
    ["tawa", 2, "طَوَى", "يَطْوِي"],
  ];
  expect(irregularVerbs.map((v) => [v.id, v.bab, v.past, v.present])).toEqual(
    expected,
  );
  expect(irregularForms).toHaveLength(196);
  for (const v of irregularVerbs) {
    expect(v.passage).toBe(v.bab * 2 + 1);
    for (const category of ["mazi", "muzari"]) {
      const rows = irregularForms.filter(
        (f) => f.verb === v.id && f.category === category,
      );
      expect(rows).toHaveLength(14);
      expect(
        new Set(rows.map((f) => [f.person, f.number, f.gender].join("/"))).size,
      ).toBe(14);
      expect(
        rows.every(
          (f) =>
            f.voice === "malum" && f.meaning && !f.meaning.includes("yardım"),
        ),
      ).toBeTruthy();
    }
  }
});

test("Hemze, idgam, misâl ve ecvef çekimleri şahıs ekine uyar", () => {
  for (const [verb, arabic, meaning] of [
    ["akhadha", "آخُذُ", "Ben alıyorum."],
    ["akhadha", "نَأْخُذُ", "Biz alıyoruz."],
    ["madda", "مَدَدْتُ", "Ben uzattım."],
    ["madda", "مَدُّوا", "Onlar (erkek) uzattılar."],
    ["madda", "يَمْدُدْنَ", "Onlar (kadın) uzatıyorlar."],
    ["waada", "وَعَدْتُمْ", "Siz (erkek) söz verdiniz."],
    ["waada", "أَعِدُ", "Ben söz veriyorum."],
    ["qala", "قَالَتَا", "İkisi (kadın) dedi."],
    ["qala", "قُلْنَا", "Biz dedik."],
    ["qala", "يَقُلْنَ", "Onlar (kadın) diyorlar."],
  ]) {
    expect(irregularForms).toContainEqual(
      expect.objectContaining({
        verb,
        arabic: arabic.normalize("NFKC"),
        meaning,
      }),
    );
  }
});

test("Nâkıs ve lefîf fiillerde yâ ve vâv çekime göre değişir", () => {
  for (const [
    verb,
    pastDual,
    pastPlural,
    pastFemale,
    presentDual,
    presentPlural,
    presentFemale,
  ] of [
    ["rama", "رَمَيَا", "رَمَوْا", "رَمَتْ", "يَرْمِيَانِ", "يَرْمُونَ", "يَرْمِينَ"],
    ["waqa", "وَقَيَا", "وَقَوْا", "وَقَتْ", "يَقِيَانِ", "يَقُونَ", "يَقِينَ"],
    ["tawa", "طَوَيَا", "طَوَوْا", "طَوَتْ", "يَطْوِيَانِ", "يَطْوُونَ", "يَطْوِينَ"],
  ]) {
    const third = irregularForms.filter(
      (f) => f.verb === verb && f.person === "third",
    );
    const form = (category: string, number: string, gender: string) =>
      third.find(
        (f) =>
          f.category === category && f.gender === gender && f.number === number,
      )?.arabic;
    expect(form("mazi", "dual", "masculine")).toBe(pastDual);
    expect(form("mazi", "plural", "masculine")).toBe(pastPlural);
    expect(form("mazi", "singular", "feminine")).toBe(pastFemale);
    expect(form("muzari", "dual", "masculine")).toBe(presentDual);
    expect(form("muzari", "plural", "masculine")).toBe(presentPlural);
    expect(form("muzari", "plural", "feminine")).toBe(presentFemale);
  }
});
