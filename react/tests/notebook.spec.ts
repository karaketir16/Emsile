import { expect, test } from "@playwright/test";

test("Kelime defterinde not, durum, kaynak ve aynı kökün örnekleri", async ({
  page,
}) => {
  await page.goto("./#ibare/3/p3_t6");
  const analysis = page.locator(".analysis:visible");
  await expect(analysis.locator("span[lang=ar]").first()).toHaveText("نَصَرَ");
  await analysis.getByRole("button", { name: "Deftere ekle" }).click();
  await analysis.getByLabel("Öğrenme durumu").selectOption("Zorlanıyorum");
  await analysis.locator("summary").filter({ hasText: "Kelime notum" }).click();
  await analysis
    .getByRole("textbox", { name: "Kelime notum" })
    .fill("Birinci bab örneğim");
  await analysis.locator('a[href="#defter"]').click();
  await expect(page.locator("main h1")).toHaveText("Kelime defterim");
  await page.reload();
  await expect(
    page.getByText("Birinci bab örneğim", { exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByLabel("Öğrenme durumu")).toHaveValue("Zorlanıyorum");
  await expect(page.locator("main h2 bdi")).toHaveText("ن ص ر");
  await expect(page.locator('a[href="#metin/defter"]')).toBeVisible();
  await page.getByText("Aynı kökten diğer örnekler").click();
  await expect(page.locator('a[href="#ibare/3/p3_t7"]')).toContainText("يَنْصُرُ");
  await page.locator('a[href="#ibare/3/p3_t6"]').click();
  await expect(analysis.getByLabel("Öğrenme durumu")).toHaveValue(
    "Zorlanıyorum",
  );
  await analysis.getByRole("button", { name: "Defterden çıkar" }).click();
  await analysis.getByRole("button", { name: "Çıkar", exact: true }).click();
  await expect(
    analysis.getByRole("button", { name: "Deftere ekle" }),
  ).toBeVisible();
});

test("Pasaj notu iki ekrandan düzenlenebilir", async ({ page }) => {
  await page.goto("./#ibare/1");
  await page.locator("summary").filter({ hasText: "Pasaj notum" }).click();
  await page.getByRole("textbox", { name: "Pasaj notum" }).fill("Giriş notu");
  await expect(page.locator('a[href="#metin/1"]')).toBeVisible();
  await page.goto("./#defter");
  await page.getByRole("button", { name: "Pasaj notları (1)" }).click();
  await expect(
    page.getByText("Giriş notu", { exact: true }).first(),
  ).toBeVisible();
  await page.locator("summary").filter({ hasText: "Pasaj notum" }).click();
  await page.getByRole("textbox", { name: "Pasaj notum" }).fill("Tekrar oku");
  await page.locator('article a[href="#ibare/1"]').click();
  await page.locator("summary").filter({ hasText: "Pasaj notum" }).click();
  await expect(page.getByRole("textbox", { name: "Pasaj notum" })).toHaveValue(
    "Tekrar oku",
  );
});
