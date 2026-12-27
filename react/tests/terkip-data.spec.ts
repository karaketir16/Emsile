import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type Phrase = {
  id: string;
  parentId?: string;
  tokenIds: string[];
  type: string;
  meaning: string;
  explanation: string;
};

function load(n: number): { tokens: { id: string }[]; phrases: Phrase[] } {
  const file = resolve(
    __dirname,
    "../../assets/data/ibare/bina/passage_" + n + ".json",
  );
  return JSON.parse(readFileSync(file, "utf8"));
}

test("61 pasajda her kelimenin terkipleri küçükten büyüğe izlenebilir", () => {
  for (let n = 1; n <= 61; n++) {
    const { tokens, phrases } = load(n);
    const ids = tokens.map((token) => token.id);
    expect(
      phrases.some((p) => p.type.includes("cümle")),
      String(n),
    ).toBe(true);
    expect(
      phrases.some((p) => p.parentId),
      String(n),
    ).toBe(true);
    for (const phrase of phrases) {
      const start = ids.indexOf(phrase.tokenIds[0]);
      expect(phrase.tokenIds.length, phrase.id).toBeGreaterThan(1);
      expect(phrase.tokenIds, phrase.id).toEqual(
        ids.slice(start, start + phrase.tokenIds.length),
      );
      expect(phrase.explanation.trim(), phrase.id).not.toBe("");
    }
    for (const id of ids) {
      const layers = phrases
        .filter((p) => p.tokenIds.includes(id))
        .sort((a, b) => a.tokenIds.length - b.tokenIds.length);
      expect(layers.length, id).toBeGreaterThan(0);
      expect(
        layers.map((p) => p.parentId),
        id,
      ).toEqual([...layers.slice(1).map((p) => p.id), undefined]);
    }
  }
});

test("Mef‘ûller, fâil ve mutâvaat örnekleri doğru cümleye bağlanır", () => {
  const layers = (n: number, id: string) =>
    load(n)
      .phrases.filter((p) => p.tokenIds.includes(id))
      .sort((a, b) => a.tokenIds.length - b.tokenIds.length);

  const [objects, sentence] = layers(14, "p14_t14");
  expect(objects.tokenIds).toEqual(["p14_t13", "p14_t14"]);
  expect(objects.explanation).toContain("ikinci mef‘ûl");
  expect(sentence.meaning).toBe("Zeyd Amr’ı faziletli zannetti.");

  const [camels] = layers(19, "p19_t18");
  expect(camels.meaning).toContain("telef oldu");
  expect(camels.explanation).toContain("fâil");

  const [action, linked] = layers(23, "p23_t26");
  const [subject, result, pair] = layers(23, "p23_t29");
  expect(action.meaning).toBe("Camı kırdım.");
  expect(subject.meaning).toBe("O cam");
  expect(result.meaning).toContain("kırıldı");
  expect(pair.id).toBe(linked.id);
});
