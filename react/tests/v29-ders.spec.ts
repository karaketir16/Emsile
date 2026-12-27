import { test, expect } from "@playwright/test";
import { rules, notes } from "../lessons.json";
import { binaLessons } from "../app/bina";

test("Şahıs ekleri meçhul ve vasıl hemzesi ölçüsünü değiştirmez", () => {
  expect(rules.mazi.passive).toContain("نُصِرْتُ");
  for (const rule of [
    rules.muzari,
    rules.cahdMutlak,
    rules.cahdMustagrak,
    rules.nefyHal,
    rules.nefyIstikbal,
    rules.tekidNefyIstikbal,
  ]) {
    expect(rule.passive).toContain("يُنْصَرُونَ");
    expect(rule.passive).toContain("orta kök harfi");
  }
  for (const word of ["اُنْصُرِي", "اِضْرِبُوا", "aslî hareke", "اِرْمِي", "اِرْمِ "])
    expect(rules.emrHazir.text).toContain(word);
});

test("Cezmde kök yâ’sı ve şahıs yâ’sı ayrılır, ortak satırlar birinci şahıstır", () => {
  for (const example of ["لَمَّا تَرْمِي", "لَمَّا يَرْمِ", "Müennes çoğul nûnu korunur"])
    expect(rules.cahdMustagrak.text).toContain(example);
  for (const [gaib, hazir] of [
    [rules.emrGaib, rules.emrHazir],
    [rules.nehyGaib, rules.nehyHazir],
  ]) {
    expect(gaib.passive).toEqual(hazir.passive);
    expect(gaib.passive).toContain("birinci şahıs");
    expect(gaib.text).toContain("üçüncü şahsı");
    expect(hazir.text).toContain("ikinci şahsı");
  }
});

test("İsim kalıplarının sınırları karşılıklı örneklerle gösterilir", () => {
  expect(notes[2]).toContain("kesralıysa");
  for (const word of ["مَضْرِبٌ", "مَضْرَبٌ", "مَنْصَرٌ"])
    expect(rules.ismZamanMekan.text).toContain(word);
  for (const rule of [rules.masdarMerre, rules.masdarNev]) {
    expect(rule.text).toContain("نِصْرَةً");
    expect(rule.text).toContain("نَصْرَةً");
  }
  for (const word of ["عُصَيْفِيرٌ", "سُفَيْرِجٌ", "ek alıştırma", "نُصَيْرُونَ"])
    expect(rules.ismTasgir.text).toContain(word);
  expect(rules.ismTafdil.text).toContain("هُمَا أَنْصَرُ مِنْهُ");
});

test("Binâ örneklerinde derece, geçişlilik ve baskı notu ayrılır", () => {
  const bab = (n: number) => binaLessons.find((item) => item.number === n)!;
  expect(bab(8).description).toContain("defalarca");
  expect(bab(17).meaning).toBe("Daha hızlı yürümek");
  expect(bab(22).meaning).toBe("Sesli okumak");
  expect(bab(24).description).toContain("kendi cilbâbını");
  expect(bab(29).description).toContain("geçişsiz");
  expect(bab(33).meaning).toBe("Sırtüstü yatmak");
  expect(bab(35).description).toContain("وَالْيَاءِ");
});

test("Biz ve bizim için ayrı ikil çekim öğretilmez", async ({ page }) => {
  for (const kind of ["attached", "independent"]) {
    await page.goto("./#cekimler/zamirler/" + kind + "/12");
    await expect(
      page.getByText(/Birinci şahsın ayrı bir ikil biçimi yoktur/),
    ).toBeVisible();
  }
});
