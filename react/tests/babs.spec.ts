import { expect, test } from "@playwright/test";
import { verbs } from "../app/data";

test("Bab karşılaştırması, ikinci bab ve çalışma bağlantıları", async ({
  page,
}) => {
  await page.goto("./#bablar");
  await page.getByRole("button", { name: "Vezin", exact: true }).click();
  const second = page.locator('a[href="#bablar/daraba"]');
  await expect(second).toContainText("يَفْعِلُ");
  await expect(second).toContainText("Kesre");
  await second.click();
  await expect(page.getByText("Zeyd Amr’a vurdu.")).toBeVisible();
  await expect(page.getByText("Cümleyi tahlil et")).toHaveAttribute(
    "href",
    "#ibare/6",
  );
  await expect(page.getByText("Pratik yap", { exact: true })).toHaveAttribute(
    "href",
    "#pratik/secim/mazi/malum/daraba",
  );
  await page.getByText("Dersi tamamla", { exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Tamamlandı" })).toBeDisabled();
  await page.getByText("Çekimleri gör", { exact: true }).click();
  await expect(page.locator(".meaning span")).toHaveText("ضَرَبَ");
});

test("Babı bul her babı bir kez sorar ve ilk denemeyi puanlar", async ({
  page,
}) => {
  await page.goto("./#bablar");
  await page.getByRole("button", { name: "Babı bul" }).click();
  const quiz = page.getByRole("region", { name: "Babı bul" });
  const seen = new Set<number>();
  for (let i = 0; i < verbs.length; i++) {
    const past = await quiz.locator("[lang=ar]").first().innerText();
    const current = verbs.find((v) => v.past === past)!;
    seen.add(current.bab);
    if (i === 0) {
      const wrong = (current.bab % verbs.length) + 1;
      await quiz.getByRole("button", { name: wrong + ". bab" }).click();
      await expect(quiz.getByRole("status")).toContainText("Tekrar dene");
    }
    await quiz.getByRole("button", { name: current.bab + ". bab" }).click();
    await quiz.getByRole("button", { name: /Sonraki soru|Sonucu gör/ }).click();
  }
  expect(seen.size).toBe(6);
  await expect(page.getByText("İlk denemede 5 / 6 doğru")).toBeVisible();
});
