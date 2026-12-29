import { expect, test, type Page } from "@playwright/test";

const study = (page: Page) =>
  page.getByRole("region", { name: "Mahfuzat çalışması" });
const button = (page: Page, name: string) =>
  study(page).getByRole("button", { name, exact: true });
const attempts = (page: Page) =>
  page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("emsile:learning:1") ?? "{}").results?.[
        "grammar:mahfuzat"
      ],
  );

test("İpuçları ve ilk cevap yenilemede korunur, tekrar yeni soru açar", async ({
  page,
}) => {
  await page.goto("./#ibare-pratik/mahfuzat/1");
  const area = study(page);
  const blanks = area.getByRole("button", { name: /kelimeyi aç/ });
  await button(page, "Bazı kelimeleri gizle").click();
  await expect(blanks).toHaveCount(2);
  await expect(area.getByRole("heading", { name: "Hatırla" })).toBeFocused();
  await button(page, "2. kelimeyi aç").press("Enter");
  await expect(blanks).toHaveCount(1);
  await page.reload();
  await expect(blanks).toHaveCount(1);
  await expect(area).toContainText("اللّٰهِ");
  await button(page, "Tümünü gizle").click();
  await expect(blanks).toHaveCount(4);
  await button(page, "Kendini sına").click();
  await expect(button(page, "Sonucu gör")).toBeDisabled();
  await button(page, "بِسْمِ").press("Space");
  await expect(area.getByRole("status")).toContainText("Rahman olan");
  await expect(button(page, "الرَّحْمٰنِ")).toBeDisabled();
  await page.reload();
  await expect(area.getByRole("status")).toContainText("Seçtiğin");
  await expect(button(page, "بِسْمِ")).toBeDisabled();
  expect(await attempts(page)).toBe("0");
  await button(page, "Sonucu gör").click();
  await expect(area).toContainText("1 soruda 0 doğru");
  await button(page, "Pasajı tekrar çalış").click();
  await button(page, "Bazı kelimeleri gizle").click();
  await button(page, "Tümünü gizle").click();
  await button(page, "Kendini sına").click();
  await button(page, "الرَّحِيمِ").click();
  await expect(area.getByRole("status")).toContainText("Doğru!");
  expect(await attempts(page)).toBe("01");
  await button(page, "Sonucu gör").click();
  await expect(area).toContainText("1 soruda 1 doğru");
});

test("Dar ekranda bütün bölümler sırayla çalışılır", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("./#ibare-pratik/mahfuzat/2");
  const area = study(page);
  for (const part of [1, 2]) {
    await expect(area).toContainText(`Bölüm ${part} / 2`);
    await expect(area).toContainText(part === 1 ? "اِعْلَمْ" : "الْمُجَرَّدِ");
    await button(page, "Bazı kelimeleri gizle").click();
    await button(page, "Tümünü gizle").click();
    await button(page, "Kendini sına").click();
    const choices = area.locator('button[lang="ar"]');
    await expect(choices).toHaveCount(3);
    expect(await area.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
    await choices.first().click();
    await button(page, part === 1 ? "Sonraki bölüm" : "Sonucu gör").click();
    await page.reload();
  }
  await expect(area).toContainText("2 soruda");
  expect(await attempts(page)).toHaveLength(2);
});

test("Geçersiz kayıt ve başka pasajın ilerlemesi kullanılmaz", async ({
  page,
}) => {
  await page.goto("./#ibare-pratik/mahfuzat/61");
  await button(page, "Bazı kelimeleri gizle").click();
  await page.goto("./#ibare-pratik/mahfuzat/1");
  await expect(study(page)).toContainText("Bölüm 1 / 1");
  await button(page, "Bazı kelimeleri gizle").click();
  await page.evaluate(() => {
    const key = "emsile:memory:1";
    const saved = JSON.parse(localStorage.getItem(key)!);
    localStorage.setItem(
      key,
      JSON.stringify({ ...saved, stage: 3, answers: [-1] }),
    );
  });
  await page.reload();
  await expect(button(page, "Bazı kelimeleri gizle")).toBeVisible();
});
