import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (file: string) =>
  JSON.parse(readFileSync(resolve(__dirname, file), "utf8"));
const parts = read("../content/word-parts.json");
const passages = Array.from({ length: 18 }, (_, i) =>
  read(`../../assets/data/ibare/bina/passage_${i + 1}.json`),
);
const words = Object.fromEntries(
  passages.flatMap((p) => p.tokens).map((t) => [t.id, t]),
);
const phrases = Object.fromEntries(
  passages.flatMap((p) => p.phrases).map((g) => [g.id, g]),
);

test("Mevzûn ve fiil tamlamalarında zamirin mercii parça ile tutarlıdır", () => {
  for (const arabic of ["مَوْزُونُهُ", "فِعْلِهِ"]) {
    const ids = Object.keys(words).filter((id) => words[id].arabic === arabic);
    expect(ids).toHaveLength(8);
    for (const id of ids) {
      const fields = words[id].analysis.fields;
      const referent = arabic === "فِعْلِهِ" ? /bu baba döner/i : /babın.*veznine/;
      expect(fields.referent ?? fields.pronoun, id).toMatch(referent);
      expect(parts[id][1].explanation, id).toMatch(referent);
      expect(parts[id][1].explanation, id).toMatch(
        /muzafun ileyh olarak mahallen mecrûr/i,
      );
      if (arabic === "فِعْلِهِ") {
        expect(fields.construction, id).toMatch(/عَيْن.*muzafun ileyh.*هِ.*muzaf/);
      }
    }
  }
});

test("Sıfatın takdirî dammesi ve harf adlarının görevi açıklanır", () => {
  for (const id of ["p5_t2", "p18_t2"]) {
    expect(words[id].analysis.fields.irab).toMatch(/menkūs.*yâ.*takdir.*damme/);
  }
  for (const id of ["p7_t23", "p18_t21"]) {
    expect(words[id].analysis.fields.root).toBeUndefined();
  }
  expect(words.p7_t23.analysis.fields.term).toContain("فَتَحَ");
  expect(words.p18_t21.analysis.fields.term).toContain("فَرَّحَ");
  expect(words.p7_t29.analysis.fields.morphology).toContain("سِدْسَةٌ");
});

test("Türkçe karşılıklar ve geçişlilik örneğe göre açıklanır", () => {
  expect(phrases.p6_g11_13.explanation).toContain("Kime vurdu?");
  for (const id of ["p13_t6", "p13_t7", "p14_t11"]) {
    expect(words[id].gloss).toContain("öyle kabul");
  }
  expect(phrases.p14_g18_19.explanation).toMatch(/Neml 27\/16.*دَاوُدَ mef‘ûl/);
  expect(passages[14].translation).toContain("köke bir harf eklenir");
  expect(words.p15_t5.analysis.fields.role).toContain(
    "takdir edilen habere bağlanır",
  );
});

test("Hemze ve şeddenin hangi biçimlerde bulunduğu ayırt edilir", () => {
  expect(phrases.p16_g7_9.explanation).toMatch(
    /أَكْرَمَ.*إِكْرَامًا.*hemze.*يُكْرِمُ.*dammeli/,
  );
  expect(phrases.p18_g7_9.explanation).toMatch(
    /فَرَّحَ.*يُفَرِّحُ.*şeddeli.*تَفْرِيحًا.*şeddesiz/,
  );
  expect(words.p18_t9.arabic).toBe("تَفْرِيحًا");
  expect(phrases.p18_g11_26.meaning).toContain(
    "İkinci kök harfinin tekrarlanması",
  );
});
