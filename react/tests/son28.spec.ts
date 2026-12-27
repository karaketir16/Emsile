import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type Token = {
  id: string;
  arabic: string;
  gloss: string;
  analysis: { kind: string; fields?: Record<string, string> };
};

const tokens: Token[] = Array.from({ length: 41 }, (_, i) => {
  const path = resolve(
    __dirname,
    "../../assets/data/ibare/bina/passage_" + (i + 21) + ".json",
  );
  return JSON.parse(readFileSync(path, "utf8")).tokens;
}).flat();
const token = (id: string) => tokens.find((word) => word.id === id)!;
const fields = (id: string) => token(id).analysis.fields!;

test("21–61. pasajlarda izafet ve cer harfi tahlilleri kelimeyle uyumludur", () => {
  const issues: string[] = [];
  for (const t of tokens) {
    const f = t.analysis.fields ?? {};
    const construct = [f.construction, f.wordForm, f.role, f.syntax].some(
      (value) => /\bmuzaf\b/i.test(value ?? ""),
    );
    if (construct && /[ًٌٍ]/.test(t.arabic)) issues.push(t.id + " tenvinli muzaf");
    if (
      t.analysis.kind === "Harf-i cer" &&
      (construct || /mansub|merfû/.test(f.irab ?? ""))
    )
      issues.push(t.id + " harf-i cer");
    if (/^Harf-i cer \+/.test(t.analysis.kind) && f.role === "Muzafun ileyh")
      issues.push(t.id + " cer harfinden sonra izafet");
  }
  expect(issues).toEqual([]);
  expect(fields("p42_t26").wordForm).toBe("Müfred, nekre");
  expect(fields("p42_t27").role).toContain("بَابٌ");
  expect(fields("p52_t22").effect).toContain("آخِرِهِ");
  expect(fields("p48_t30").role).toContain("mecrûr");
});

test("Yazılı zamirlerin harekesi, kişi ve sayı bilgileri korunur", () => {
  const errors: string[] = [];
  for (const { arabic, id, analysis } of tokens) {
    const f = analysis.fields ?? {};
    const pronoun = f.pronoun ?? "";
    const suffix = arabic.match(/(هِ|هُ|هَا)$/u)?.[0];
    if (suffix && pronoun && !pronoun.startsWith(suffix)) errors.push(id);
    if (suffix === "هَا" && /müzekker/.test(pronoun)) errors.push(id);
    if ((suffix === "هِ" || suffix === "هُ") && /müennes/.test(pronoun))
      errors.push(id);
    if (
      arabic.endsWith("تُ") &&
      f.conjugation &&
      !/^1\. şahıs.*tekil/.test(f.person)
    )
      errors.push(id);
    if (
      /ت[ِْ]$/.test(arabic) &&
      f.conjugation &&
      !/müennes, tekil/.test(f.person)
    )
      errors.push(id);
  }
  expect(errors).toEqual([]);
  expect(token("p52_t67").gloss).toBe("Ortasında");
  expect(fields("p35_t4").wordForm).toContain("müennes");
  expect(fields("p35_t4").wordForm).not.toContain("müzekker");
  expect(fields("p60_t65").person).toContain("müennes, çoğul");
});

test("Gayr-i munsarıf sıfatın cerri ve takdirî harekeler", () => {
  for (const t of tokens.filter((t) => t.arabic === "آخَرَ")) {
    expect(t.analysis.fields?.irab, t.id).toContain("fetha ile mecrûr");
    expect(t.analysis.fields?.role, t.id).toContain("حَرْفٍ");
  }
  for (const t of tokens.filter((t) => t.arabic === "الثَّانِي")) {
    expect(t.analysis.fields?.irab, t.id).toMatch(/takdir|mukadder/i);
  }
  for (const id of ["p41_t4", "p41_t9", "p60_t41w"])
    expect(fields(id).irab).toContain("takdir edilen zamme");
  for (const id of ["p60_t38", "p60_t44"]) {
    expect(fields(id).irab).toContain("takdir edilen sükûn");
    expect(fields(id).pattern).toContain("يَمْدُدْ");
  }
});
