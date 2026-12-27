import { test, expect } from "@playwright/test";

test("İlk derste yanlış cevabı düzelt, yarıda kaldığın yere dön ve bildiğini yeni fiile aktar", async ({
  page,
}) => {
  await page.goto("./");
  const choose = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.getByText("Derse başla").click();
  await choose("يَنْصُرُ");
  await expect(page.getByRole("status")).toContainText("Bitmiş olanı seç");
  await choose("نَصَرَ");
  await choose("Devam et");
  await expect(page.getByText("Adım 2 / 3")).toBeVisible();
  await page.reload();
  await choose("ن ص ر");
  await choose("Devam et");
  await choose("يَكْتُبُ");
  await choose("Dersi bitir");
  await expect(page.getByText("İlk dersin tamamlandı")).toBeVisible();
  await expect
    .poll(async () =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("emsile:progress:1")!).starterStep,
      ),
    )
    .toBe(3);
  const state = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("emsile:progress:1")!),
  );
  expect(state.lessons).toEqual(["baslangic"]);
  expect(Object.keys(state.schedule)).toHaveLength(2);
  expect([state.attempts, state.correct]).toEqual([4, 3]);
  await page.getByText("24 sîgayı incele").click();
  await expect(page.locator(".muRow")).toHaveCount(24);
});

test("Ortak yazım, bitişik zamir ve hâl örnekleri seçilen hücreyi izler", async ({
  page,
}) => {
  await page.goto("./#cekimler/muzari/malum/3/rama");
  const guide = page.locator(".tableGuide");
  await expect(guide).toContainText("Aynı yazılış");
  await expect(page.locator("td a[data-shared]")).toHaveCount(1);
  await page.locator("td a").filter({ hasText: "تَرْمِينَ" }).first().click();
  await expect(guide).toContainText("ref alâmeti");
  await expect(guide).toContainText("أَنْتِ");
  await expect(guide).toContainText("أَنْتُن");
  await page.goto("./#cekimler/zamirler/attached/0");
  await expect(guide).toContainText("كِتَابُهُمْ");
  await expect(guide).toContainText("رَأَيْتُهُمْ");
  await page.goto("./#cekimler/zamirler/attached/13");
  await expect(guide).toContainText("كِتَابِي");
  await expect(guide).toContainText("رَآنِي");
  await page.goto("./#cekimler/ismFail");
  await expect(guide).toContainText("مَرَرْتُ بِنَاصِرَيْنِ");
  await page.goto("./#cekimler/mazi/mechul/0/kataba");
  await expect(guide).toContainText("Ders yazıldı.");
  await page.goto("./#cekimler/mazi/malum/0/qala");
  await expect(page.locator(".coverageHint")).toContainText("قِيلَ");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("Otomatik denetimin kapsamı ile hoca incelemesi ayırt edilir", async ({
  page,
}) => {
  await page.goto("./");
  const panel = page.locator(".contentStatus");
  await panel.locator("summary").click();
  await expect(panel).toContainText("17.609 çekim");
  await expect(panel).toContainText("Öğretmen incelemesi bekliyor");
  await page.goto("./#bablar/bab28");
  await expect(panel).toContainText("28. bab");
  await panel.locator("summary").click();
  await panel.getByRole("link").click();
  await expect(page).toHaveURL(/#ibare\/46$/);
  await expect(page.getByText("Tashihli okuma", { exact: true })).toBeVisible();
  await panel.locator("summary").click();
  await expect(panel).toContainText("46. pasaj");
});
