import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function read(path: string) {
  return JSON.parse(readFileSync(resolve(__dirname, path), "utf8"));
}

const parts = read("../content/word-parts.json");
const entries = new Map();
for (let n = 19; n <= 28; n++) {
  const passage = read(`../../assets/data/ibare/bina/passage_${n}.json`);
  for (const item of [...passage.tokens, ...passage.phrases])
    entries.set(item.id, item);
}
const fields = (id: string) => entries.get(id).analysis.fields;

test("İki kişi ifadesinde bağlı okuma ve baskı yazımı ayrılır", () => {
  for (const id of ["p21_t4", "p21_t12", "p27_t28", "p27_t33", "p27_t42"]) {
    const token = entries.get(id);
    expect(token.printedArabic).toBe(
      id.startsWith("p21") ? "الإثنين" : "الاثنين",
    );
    expect(token.arabic).toBe("الِاثْنَيْنِ");
    expect(token.analysis.details[0].value).toContain("lâm kesralı");
    expect(fields(id).irab).toContain("Yâ");
  }
  expect(entries.get("p27_g39_46").meaning).toContain("İki veya daha fazla");
});

test("İnfi‘âl adı mâzi okunuşundan, masdar eklenen harften ayrılır", () => {
  for (const i of [3, 4, 5, 6, 7, 8, 9, 10, 22, 27]) {
    const f = fields(`p23_t${i}`);
    expect(f.bab ?? f.referent).toMatch(/[İi]nfi‘âl babı/);
  }
  expect(entries.get("p23_t3").gloss).toContain("infa‘ale");
  expect(entries.get("p20_g3_7").explanation).toContain("üç masdar");
  for (let n = 23; n <= 27; n++) {
    expect(fields(`p${n}_t17`).meaning).toContain("harf ekleme");
    expect(entries.get(`p${n}_g7_9`).explanation).toContain("masdar");
  }
  expect(entries.get("p25_g7_9").explanation).toContain("iki râ arasına elif");
});

test("Zamir, atıf ve sıfatın bağlı olduğu unsur gösterilir", () => {
  for (const id of ["p22_t6", "p28_t6"]) {
    expect(fields(id).role).toContain("زِيدَ");
    expect(parts[id][1].explanation).toContain("مَا");
  }
  for (const n of [25, 26]) {
    const target = entries.get(`p${n}_t18`).arabic;
    expect(parts[`p${n}_t21`][1].explanation).toContain(target);
    expect(fields(`p${n}_t21`).role).toContain(target);
  }
  expect(fields("p23_t31").role).toBe("إِنَّ edatının ismi");
  expect(fields("p23_t33").role).toBe("إِنَّ edatının haberi");
  expect(fields("p23_t34").role).toContain("fiil cümlesi أَثَرٌ");
});

test("Topluluk ismi, bedensel kusur ve fiil hükümleri bağlama uyar", () => {
  for (const id of ["p19_t18", "p24_t30", "p24_t33"]) {
    expect(entries.get(id).analysis.kind).toContain("ism-i cem‘");
    expect(fields(id).wordForm).toContain("müennes");
  }
  expect(parts.p25_t34[1].explanation).toContain("bedensel kusur");
  expect(fields("p26_t7").transitivity).toContain("nesnesiz");
  expect(fields("p26_t31").meaning).toContain("aşama aşama elde etme");
  expect(fields("p26_t35").role).toContain("câmid hâl");
  expect(fields("p28_t5").transitivity).toContain("malûmu müteaddi");
  expect(fields("p28_t5").conjugation).toContain("meçhul");
});
