import { expect, test, type Page } from "@playwright/test";
import { isLearningData } from "../app/learning";

const data = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("emsile:learning:1")!));

test("İbare rotası, ilk yanıt ve ertesi günün yeni hedefleri", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2027-02-01T12:00:00Z"));
  await page.goto("./");
  await page.getByRole("link", { name: /Günlük çalışma/ }).click();
  await page.getByRole("button", { name: "İbare", exact: true }).click();
  await page.getByRole("link", { name: /1\. pasajı oku/ }).click();
  await page.getByRole("button", { name: "Okudum" }).click();
  await page.getByRole("link", { name: "Günlük planım" }).click();
  await page.getByRole("link", { name: /İ‘rab.*1\. pasajda/ }).click();
  await expect(page).toHaveURL(/#ibare-pratik\/irab\/1$/);
  await page
    .getByRole("button", { name: "Başındaki harf-i cerle mecrûrdur" })
    .click();
  await expect(page.getByRole("status")).toContainText("doğru değil");
  await page.reload();
  await expect(page.getByText(/lafzına cerde uyar/)).toBeVisible();
  await page.getByRole("link", { name: "Günlük planım" }).click();
  await expect(page.getByText("2 / 3", { exact: true })).toBeVisible();
  await expect(page.getByText(/1 soruda 1 kez/)).toBeVisible();
  const stats = await data(page);
  expect(isLearningData(stats)).toBe(true);
  expect(stats.days["2027-02-01"]).toMatchObject({
    study: "ibare/1",
    correct: 0,
    total: 1,
  });
  expect(stats.drills["irab/1"]).toBe(false);
  await page.clock.setFixedTime(new Date("2027-02-02T12:00:00Z"));
  await page.reload();
  await expect(page.getByText("0 / 3", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /2\. pasajı oku/ }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("group", { name: "Çalışma yolu" })
      .getByRole("button", { name: "İbare", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('li[aria-label^="2027-02-01"]')).toContainText("1");
});

test("Terkip seçim sırasından bağımsızdır, yalnız grubun tamamı puan getirir", async ({
  page,
}) => {
  await page.goto("./#ibare-pratik/terkip/1");
  const parts = page.getByLabel("Pasaj metni").getByRole("button");
  await parts.nth(3).click();
  await page.reload();
  await expect(parts.nth(3)).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Kontrol et" }).click();
  await expect(page.getByRole("status")).toContainText("farklı");
  await page.getByRole("button", { name: "Yeniden çöz" }).click();
  await parts.nth(3).click();
  await parts.nth(2).click();
  await page.getByRole("button", { name: "Kontrol et" }).click();
  await expect(page.getByRole("status")).toHaveText("Doğru!");
  await page.reload();
  await expect(page.getByRole("status")).toHaveText("Doğru!");
  expect((await data(page)).results["grammar:terkip"]).toBe("01");
  await page.getByRole("link", { name: "Tahlili aç" }).click();
  await expect(
    page.getByRole("region", { name: "Terkip tahlili" }),
  ).toContainText("Ardışık sıfatlar");
  await page.getByRole("link", { name: "Soruya dön" }).click();
  await expect(page.getByRole("status")).toHaveText("Doğru!");
  await page.getByRole("link", { name: "Sonraki pasaj" }).click();
  await expect(
    page.getByText("Toplam bab sayısını temyiziyle birlikte seç."),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "İbare alıştırmaları", exact: true })
    .click();
  await expect(page.getByText("1 / 61 pasaj · 1 doğru")).toBeVisible();
});

test("Sarf için odaklı vezin turu ve ana sayfaya dönen kayıt", async ({
  page,
}) => {
  await page.goto("./#plan");
  await page.getByRole("button", { name: "Sarf", exact: true }).click();
  await page.getByRole("link", { name: /Vezin bulma/ }).click();
  await expect(page).toHaveURL(/#metin\/mod-pattern$/);
  await page.getByRole("button", { name: /Vezin bulma/ }).click();
  await page.getByRole("link", { name: "Ana sayfa", exact: true }).click();
  await page.getByRole("link", { name: "Metin turuna devam et" }).click();
  await expect(page.getByText("1 / 5", { exact: true })).toBeVisible();
});
