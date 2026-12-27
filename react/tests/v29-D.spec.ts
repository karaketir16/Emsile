import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) =>
  JSON.parse(readFileSync(resolve(__dirname, path), "utf8"));
const parts = read("../content/word-parts.json");
const passages = Array.from({ length: 11 }, (_, i) =>
  read("../../assets/data/ibare/bina/passage_" + (39 + i) + ".json"),
);
const byId = new Map(
  passages.flatMap((p) =>
    [...p.tokens, ...p.phrases].map((item) => [item.id, item] as const),
  ),
);
const fields = (id: string) => byId.get(id).analysis.fields;
const notes = (n: number) =>
  passages[n - 39].notes.map((note: { text: string }) => note.text).join(" ");

test("Cilbâbı Zeyd giyer ve açık nesne Lebise fiiline aittir", () => {
  expect([8, 9, 10, 11].map((n) => byId.get("p40_t" + n).gloss)).toEqual([
    "Cilbâb giydi",
    "Cilbâb giyer",
    "Cilbâb giymek",
    "Ve cilbâb giymek",
  ]);
  expect(notes(40)).toMatch(/Zeyd giyer.*başka birine cilbâb giydirir/);
  expect(byId.get("p40_g33_34").explanation).toMatch(/açık nesne yoktur.*لَبِسَ/);
  expect(byId.get("p40_g35_37").explanation).toContain("Lebise");
  for (const id of ["p40_t24", "p48_t25"])
    expect(fields(id).role).toMatch(/muzafun ileyhi.*muzafıdır/);
});

test("Sırtüstü yatma örneği fiil ve fâilden oluşur", () => {
  expect(fields("p41_t27").syntax).toMatch(/Mâzi fiil.*زَيْدٌ/);
  expect(fields("p41_t27").syntax).not.toContain("haber");
  expect(fields("p41_t28").role).toBe("Fâil");
  expect(fields("p41_t8").syntax).toContain("dizisinin tamamı");
  expect(notes(41)).toMatch(/سَلْقَاءً.*سِلْقَاءً.*الْمُلْحَقِ وَالْمُلْحَقِ بِهِ/);
  expect(byId.get("p41_g41_42").explanation).toContain("Yâ cer alâmetidir");
  expect(byId.get("p41_g43_45").explanation).toMatch(
    /بِ harf-i cer.*هِ ise zamir/,
  );
  expect(parts.p41_t44[1].explanation).toContain("Rubâî");
});

test("Meçhul çatı geçişlilikten, sıla zamiri harf-i cerden ayrılır", () => {
  for (const id of ["p42_t18", "p44_t5", "p46_t33", "p46_t43"]) {
    expect(fields(id).conjugation).toContain("meçhul");
    expect(fields(id)).not.toHaveProperty("transitivity");
  }
  for (const id of ["p42_t19", "p44_t6"]) {
    expect(fields(id).referent).toContain("مَا ism-i mevsûlüne");
    expect(parts[id][1].explanation).toContain("مَا ism-i mevsûlüne");
  }
  expect(byId.get("p46_g32_42").explanation).toMatch(
    /يُقَالُ.*haberidir.*mahallen mecrûr/,
  );
  expect(fields("p46_t51").syntax).toContain("takdir edilir");
  expect(fields("p47_t5").referent).toMatch(/otuz beş.*مُلْحَقَات/);
  expect(fields("p47_t7").syntax).toContain("mahallen mecrûr");
  expect(fields("p49_t26").role).not.toContain("haber");
  expect(parts.p49_t26[1].explanation).toContain("tamamı haberdir");
});

test("Alâmetler ziyadeyi, rubâî örnekler iki lâmı gösterir", () => {
  for (const [id, pattern] of Object.entries({
    p39_g13_24: /arasına yâ/,
    p40_g13_28: /Son kök harfi tekrarlanır/,
    p41_g13_23: /Sona yâ/,
    p43_g9_19: /Başa tâ/,
    p45_g10_25: /hemze.*nûn/,
    p46_g10_28: /hemze.*dördüncü/,
    p48_g10_28: /tâ.*tekrarlanır/,
    p49_g10_24: /tâ.*vâv/,
  }))
    expect(byId.get(id).meaning).toMatch(pattern);
  for (const id of ["p43_g6_8", "p45_g7_9", "p46_g7_9"])
    expect(byId.get(id).explanation).toContain("birinci lâm ve ikinci lâm");
});
