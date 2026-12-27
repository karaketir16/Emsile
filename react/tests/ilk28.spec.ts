import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type Word = {
  id: string;
  arabic: string;
  gloss: string;
  analysis: {
    fields?: Record<string, string>;
    details?: { label: string; value: string }[];
  };
};
const words = Array.from({ length: 20 }, (_, i) => {
  const path = resolve(
    __dirname,
    "../../assets/data/ibare/bina/passage_" + (i + 1) + ".json",
  );
  return JSON.parse(readFileSync(path, "utf8")).tokens as Word[];
}).flat();
const word = (id: string) => words.find((w) => w.id === id)!;
const fields = (id: string) => word(id).analysis.fields!;

test("Besmelede muzafın harekesi ve takdir ihtimali gösterilir", () => {
  const first = fields("p1_t1");
  expect(first.structure).toContain("بِ");
  expect(first.noun).toContain("اِسْمِ");
  expect(first.role).toContain("Muzaf");
  expect(first.role).toContain("tenvin almaz");
  expect(first.irab).toContain("kesra");
  expect(first.ellipsis).toContain("أَبْدَأُ");
  expect(first.ellipsis).toContain("edilebilir");
  expect(word("p1_t1").analysis.details).toContainEqual({
    label: "Muzafun ileyh",
    value: word("p1_t2").arabic,
  });
  expect(fields("p1_t2").role).toBe("Muzafun ileyh");
});

test("İlk yirmi pasajda bitişik hâ zamiri kendi harekesiyle açıklanır", () => {
  expect(words).toHaveLength(377);
  const attached = words.filter(
    (w) => /[ه][ُِ]$/u.test(w.arabic) && w.analysis.fields?.pronoun,
  );
  expect(attached.filter((w) => w.arabic.endsWith("هِ"))).toHaveLength(13);
  for (const w of attached) {
    expect(
      w.analysis.fields!.pronoun.startsWith(w.arabic.slice(-2)),
      w.id,
    ).toBe(true);
  }
  for (const w of words.filter((w) =>
    ["الْمَاضِي", "الْمُتَعَدِّي"].includes(w.arabic),
  )) {
    expect(w.analysis.fields!.irab, w.id).toMatch(/takdir/);
  }
});

test("Muzafın sonuna tenvin eklenmez, zincirleme izafette iki görev ayırt edilir", () => {
  const linked = words.filter((w) =>
    /muzaf(?!un)/i.test(
      [
        w.analysis.fields?.wordForm,
        w.analysis.fields?.role,
        w.analysis.fields?.construction,
      ].join(" "),
    ),
  );
  expect(linked.length).toBeGreaterThan(40);
  for (const item of linked) expect(item.arabic, item.id).not.toMatch(/[ًٌٍ]ا?$/u);
  for (const item of words.filter((w) => w.arabic === "فِعْلِهِ")) {
    expect(item.analysis.fields!.role).toContain("Muzafun ileyh");
    expect(item.analysis.fields!.construction).toContain("muzaf");
  }
});

test("Sayı ve sayılan isim, birleşik sayı ve temyiz ayrı görevlerdir", () => {
  expect(word("p15_t1").gloss).toBe("Ve iki");
  expect(word("p15_t2").gloss).toBe("On");
  expect(fields("p15_t1").irab).toContain("Elif");
  expect(fields("p15_t2").wordForm).toContain("mebni");
  expect(fields("p15_t3").irab).toContain("mansub");
  for (const [number, noun] of [
    ["p15_t10", "p15_t11"],
    ["p15_t28", "p15_t29"],
    ["p16_t15", "p16_t16"],
    ["p18_t15", "p18_t16"],
    ["p20_t19", "p20_t20"],
  ]) {
    expect(fields(number).wordForm, number).toContain("müennes");
    expect(fields(noun).role, noun).toContain("Muzafun ileyh");
    expect(fields(noun).irab, noun).toContain("mecrûr");
  }
});
