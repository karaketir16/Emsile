import { expect, test } from "@playwright/test";

test("Kitap yazımı ve okuma tercihleri yenilemeden sonra korunur", async ({
  page,
}) => {
  await page.goto("./#ibare/2");
  const word = page.locator(".passage [lang=ar]").nth(6);
  await expect(word).toHaveText("بَاباً،");
  const initial = await word.evaluate((element) =>
    parseFloat(getComputedStyle(element).fontSize),
  );
  await page.getByRole("button", { name: "Yazıyı büyüt" }).click();
  await page.getByRole("button", { name: "Harekeler" }).click();
  await page.getByRole("button", { name: "Kırık mana" }).click();
  await page.getByRole("button", { name: "Tercüme" }).click();
  await page.reload();
  await expect(word).toHaveText("باباً،");
  await expect(page.locator(".passage small").nth(6)).toHaveText("Bab olarak");
  await expect(page.locator(".translation")).toBeVisible();
  expect(
    await word.evaluate((element) =>
      parseFloat(getComputedStyle(element).fontSize),
    ),
  ).toBeGreaterThan(initial);
  await page.getByLabel("Pasaj", { exact: true }).selectOption("3");
  await expect(page.locator(".passage [lang=ar]").nth(2)).toHaveText("فَعَلَ –");
});

test("Uzun pasajda kelime bağlantısı, tahlil ve sağdan sola gezinme", async ({
  page,
}, info) => {
  await page.goto("./#ibare/58/p58_t91");
  const word = page.locator('.passage button[aria-pressed="true"]');
  const analysis = page.locator(".analysis:visible");
  await expect(analysis).toContainText("91 / 92");
  await page.getByRole("button", { name: "Sonraki kelime" }).click();
  await expect(word).toContainText("وَقَى");
  await expect(
    page.getByRole("button", { name: "Sonraki kelime" }),
  ).toBeDisabled();
  await expect(word).toBeInViewport({ ratio: 0.9 });
  if (info.project.name === "phone") {
    await expect
      .poll(async () => {
        const rect = await word.boundingBox();
        const panel = await analysis.boundingBox();
        return !!rect && !!panel && rect.y + rect.height <= panel.y;
      })
      .toBe(true);
  }
  await page.getByRole("button", { name: "Önceki kelime" }).click();
  await expect(analysis).toContainText("91 / 92");
  await word.press("ArrowRight");
  await expect(analysis).toContainText("90 / 92");
  await word.press("ArrowLeft");
  await expect(analysis).toContainText("91 / 92");
});
