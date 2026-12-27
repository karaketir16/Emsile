import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) =>
  JSON.parse(readFileSync(resolve(__dirname, path), "utf8"));
const passage = (n: number) =>
  read("../../assets/data/ibare/bina/passage_" + n + ".json");
const token = (n: number, k: number) =>
  passage(n).tokens.find((t: { id: string }) => t.id === "p" + n + "_t" + k);
const parts = read("../content/word-parts.json");

test("İki سَارَ örneği de mâzi ve lâzımdır", () => {
  for (const k of [34, 41]) {
    expect(token(31, k)).toMatchObject({
      arabic: "سَارَ",
      gloss: "Yürüdü",
      analysis: {
        fields: {
          conjugation: "Fiil-i mâzi, malûm",
          person: "3. şahıs, müzekker, tekil",
          transitivity: "Lazım",
        },
      },
    });
  }
  expect(passage(31).translation).toContain("Develer hızlı yürüdüğünde");
});

test("Hız artışı ve harf ekleme ayrı anlamlardır", () => {
  const explanation = parts.p31_t43[1].explanation;
  expect(explanation).toContain("artış");
  expect(explanation).toContain("سُرْعَةٍ");
  expect(explanation).not.toContain("harf");
  for (const n of [29, 30, 31, 32]) {
    expect(token(n, 17).analysis.fields.meaning).toContain("Ekleme");
  }
});

test("İf‘ilâl öğretim satırında vasıl hemzesiyle gösterilir", () => {
  expect(token(32, 42)).toMatchObject({
    arabic: "الِافْعِلَالِ",
    printedArabic: "الإفعلال",
  });
});

test("İzafet zincirinin ortasındaki isim iki görev taşır", () => {
  for (const [n, k] of [
    [30, 25],
    [30, 51],
    [32, 29],
  ]) {
    expect(token(n, k).analysis.fields.role).toMatch(/muzafun ileyhi.*muzafı/);
  }
  expect(token(35, 5).analysis.fields.role).toContain("sıfat");
  expect(token(35, 6).analysis.fields.role).toContain("haber");
});

test("Harf adları örnekteki kök harfini gösterir", () => {
  for (const [id, letter] of Object.entries({
    p30_t30: "ب",
    p31_t24: "ذ",
    p32_t24: "ر",
    p36_t23: "ق",
    p37_t23: "ط",
    p38_t23: "ر",
  })) {
    expect(parts[id][1].explanation).toContain(letter);
    expect(parts[id][1].explanation).toContain("kök harfini");
  }
});
