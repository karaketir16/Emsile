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
    expect(
      words.slice(split - 2 - lesson.patternMasdars.length, split),
    ).toEqual([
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
  await page.getByRole("button", { name: "Masdarı gizle" }).click();
  const task = page.getByRole("region", { name: "Masdar alıştırması" });
  for (const [i, word] of item.masdars.entries()) {
    if (i) await task.getByText("Sonraki masdar").click();
    await expect(task.getByRole("heading")).toContainText(word);
    await expect(task.getByRole("button")).toHaveCount(3);
    const answer = task.getByRole("button", {
      name: item.patternMasdars[i],
      exact: true,
    });
    await answer.click();
    await expect(answer).toBeDisabled();
    await expect(task.getByRole("status")).toContainText("Doğru!");
    await expect(task).toContainText("Yardımlı deneme");
  }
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

test("7. babda fâil ve mef‘ûl, 33 ve 35. bablarda muzâri sonu", async ({
  page,
}) => {
  await page.goto("./#bablar/bab7");
  const roles = page.getByRole("region", { name: "Cümlede görevler" });
  await roles.getByText("عَمْرًا").click();
  await expect(roles.getByRole("status")).toContainText("mansup");
  await roles.getByText("زَيْدٌ").click();
  await expect(roles.getByRole("heading")).toHaveText("Mef‘ûlü seç");
  await roles.getByText("عَمْرًا").click();
  await expect(roles.getByRole("status")).toContainText(
    "Zeyd, Amr’a ikram etti.",
  );
  for (const number of [33, 35]) {
    await page.goto("./#bablar/bab" + number);
    const compare = page.getByRole("region", {
      name: "33 ve 35. babı karşılaştır",
    });
    await compare.getByText("يَتَسَلْقَى").click();
    await expect(compare.getByRole("status")).toContainText("Tekrar dene");
    await compare.getByText("يَسْلَنْقِي").click();
    await expect(compare.getByRole("status")).toContainText("Doğru!");
  }
});
