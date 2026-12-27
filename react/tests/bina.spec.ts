import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { binaLessons } from "../app/bina";

test("7–35. babların vezinleri ve örnekleri Binâ pasajlarıyla eşleşir", () => {
  expect(binaLessons.map((b) => b.number)).toEqual(
    Array.from({ length: 29 }, (_, i) => i + 7),
  );
  for (const lesson of binaLessons) {
    const file = resolve(
      __dirname,
      "../../assets/data/ibare/bina/passage_" + lesson.passage + ".json",
    );
    const words = JSON.parse(readFileSync(file, "utf8")).tokens.map(
      (word: { arabic: string }) => word.arabic,
    );
    const split = words.indexOf("مَوْزُونُهُ");
    expect(split).toBeGreaterThan(0);
    const join = (masdars: string[]) =>
      masdars.map((item, i) => (i ? "وَ" + item : item));
    expect(words.slice(lesson.passage === 34 ? 3 : 2, split)).toEqual([
      lesson.patternPast,
      lesson.patternPresent,
      ...join(lesson.patternMasdars),
    ]);
    expect(words.slice(split + 1, words.indexOf("وَعَلَامَتُهُ"))).toEqual([
      lesson.past,
      lesson.present,
      ...join(lesson.masdars),
    ]);
  }
});

test("35 bab, masdar alıştırması, kaynak ve ders kaydı", async ({ page }) => {
  await page.goto("./#bablar");
  await expect(page.locator('main a[href^="#bablar/"]')).toHaveCount(35);
  const item = binaLessons[2];
  await page.getByLabel("Bab grubu").selectOption({ label: item.group });
  await expect(page.locator('main a[href^="#bablar/"]')).toHaveCount(3);
  await page.locator('a[href="#bablar/bab9"]').click();
  await page.getByRole("button", { name: "Masdarı göster" }).click();
  for (const masdar of item.masdars)
    await expect(page.locator("section").first()).toContainText(masdar);
  await page
    .getByRole("button", { name: item.masdars[0], exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Doğru!");
  await expect(page.getByText("Binâ’da kuralı oku")).toHaveAttribute(
    "href",
    "#ibare/20",
  );
  await page.getByRole("button", { name: "Dersi tamamla" }).click();
  await page.getByRole("link", { name: "10. baba geç" }).click();
  await expect(
    page.getByRole("button", { name: "Masdarı göster" }),
  ).toHaveAttribute("aria-expanded", "false");
  await page.goto("./#bablar");
  await expect(page.getByLabel("Tamamlanan bablar")).toHaveAttribute(
    "value",
    "1",
  );
});
