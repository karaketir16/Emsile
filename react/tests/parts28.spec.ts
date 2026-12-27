import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type Part = { arabic: string; label: string; explanation: string };
type Token = { id: string; arabic: string; analysis: { kind: string } };
const read = (file: string) =>
  JSON.parse(readFileSync(resolve(__dirname, file), "utf8"));
const parts: Record<string, Part[]> = read("../content/word-parts.json");
const words: Token[] = Array.from({ length: 61 }, (_, i) =>
  read("../../assets/data/ibare/bina/passage_" + (i + 1) + ".json"),
).flatMap((passage) => passage.tokens);

test("Parçalar 61 pasajın metnindeki kelimeyi harekeleriyle yeniden oluşturur", () => {
  const byId = new Map(words.map((w) => [w.id, w.arabic]));
  const errors: string[] = [];
  for (const [id, items] of Object.entries(parts)) {
    if (
      items.length < 2 ||
      items.some(
        (part) =>
          !part.label.trim() ||
          !part.explanation.trim() ||
          !/^\p{Script=Arabic}[\p{Script=Arabic}\p{M}]*$/u.test(part.arabic),
      ) ||
      items.map((part) => part.arabic).join("") !== byId.get(id)
    )
      errors.push(id);
  }
  expect(errors).toEqual([]);
  const missing = words.filter(
    (w) => w.analysis.kind.includes("+") && !parts[w.id],
  );
  expect(missing.map((w) => w.id)).toEqual([]);
});

test("Besmeledeki bâ ve muzaf isim ayrı incelenir", () => {
  const [ba, noun] = parts.p1_t1;
  expect(ba).toMatchObject({ arabic: "بِ", label: "Harf-i cer" });
  expect(noun).toMatchObject({ arabic: "سْمِ", label: "İsim" });
  expect(noun.explanation).toContain("اِسْمِ");
  expect(noun.explanation).toContain("tenvin almaz");
  expect(noun.explanation).not.toContain("اِسْمٌ");
});

test("Kök vâvı bağlaçtan ve kök fâsı sonuç bildiren fâdan ayrılır", () => {
  for (const w of words.filter((t) =>
    ["وَعَدَ", "وَقَى", "وَسْوَسَ", "وَجِلَ", "وَرِثَ", "فَتَحَ", "فَعَلَ"].includes(t.arabic),
  ))
    expect(parts[w.id], w.id).toBeUndefined();
  expect(parts.p52_t67.map((p) => p.arabic)).toEqual(["وَسَطِ", "هَا"]);
  expect(parts.p43_t2a.map((p) => p.arabic)).toEqual(["وَ", "وَزْنُ", "هُ"]);
  expect(parts.p23_t27.map((p) => p.arabic)).toEqual(["فَ", "انْكَسَرَ"]);
});

test("Fâil zamiri, müenneslik tâsı ve mef‘ûl zamiri ayrı açıklanır", () => {
  expect(parts.p23_t25.at(-1)).toMatchObject({
    arabic: "تُ",
    label: "Fâil zamiri",
  });
  expect(parts.p52_t51.at(-1)).toMatchObject({
    arabic: "تْ",
    label: "Müenneslik tâsı",
  });
  expect(parts.p61_t15.at(-1)).toMatchObject({
    arabic: "تِ",
    label: "Müenneslik tâsı",
  });
  expect(parts.p60_t65.at(-1)).toMatchObject({
    arabic: "نَ",
    label: "Fâil zamiri",
  });
  expect(parts.p21_t20.at(-1)).toMatchObject({
    arabic: "هُمُ",
    label: "Mef‘ûl zamiri",
  });
  expect(parts.p61_t51.at(-1)).toMatchObject({
    arabic: "هَا",
    label: "Mef‘ûl zamiri",
  });
});
