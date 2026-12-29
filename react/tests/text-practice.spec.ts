import { test, expect } from "@playwright/test";

test("Defterden harekeleme, ipucu ve ertesi gün aynı kelime", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2027-01-08T12:00:00Z"));
  await page.addInitScript(() =>
    localStorage.setItem(
      "emsile:notebook:1",
      JSON.stringify({
        words: [
          {
            id: "p3_t6",
            passage: 3,
            arabic: "نَصَرَ",
            gloss: "Yardım etti",
            note: "",
            status: "Öğreniyorum",
          },
        ],
        notes: {},
      }),
    ),
  );
  await page.goto("./#metin/defter");
  await page.getByRole("button", { name: /Harekeleme/ }).click();
  const check = page.getByRole("button", { name: "Kontrol et" });
  await expect(check).toBeDisabled();
  await page.getByRole("button", { name: "Kesre", exact: true }).click();
  await check.click();
  await expect(page.getByRole("status")).toContainText("1. harfin");
  await expect(page.getByRole("button", { name: "1. harf ن" })).toBeFocused();
  await expect(page.getByRole("button", { name: "1. harf ن" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const fatha = page.getByRole("button", { name: "Fetha", exact: true });
  for (let i = 0; i < 3; i++) await fatha.click();
  await check.click();
  await expect(page.getByRole("link", { name: "Tahlili aç" })).toHaveAttribute(
    "href",
    "#ibare/3/p3_t6",
  );
  await expect(page.getByText("Sonraki tekrar 9 Ocak 2027")).toBeVisible();
  await page.getByText("Sonucu gör").click();
  await expect(page.getByText("İlk denemede 0 / 1 doğru")).toBeVisible();
  await page.clock.setFixedTime(new Date("2027-01-09T12:00:00Z"));
  await page.goto("./#metin/tekrar");
  await page.getByRole("button", { name: "Tekrara başla" }).click();
  await expect(page.getByRole("group", { name: "Harfler" })).toHaveText("نصر");
});

test("Pasajdan vezin, kök ve anlam soruları", async ({ page }) => {
  await page.goto("./#metin/12");
  await page.getByRole("button", { name: /Vezin bulma/ }).click();
  for (const option of ["فَعَلَ", "فَعِلَ"])
    await expect(
      page.getByRole("button", { name: option, exact: true }),
    ).toBeVisible();
  await page.getByRole("button", { name: "فَعُلَ", exact: true }).click();
  await expect(page.getByText("Güzel oldu", { exact: true })).toBeVisible();
  await page.getByText("Sonucu gör").click();
  await page.getByText("Yeni çalışma").click();
  await page.getByRole("button", { name: /Kök bulma/ }).click();
  await expect(page.getByText("Bu kelimenin kökü hangisi?")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Turu bırak" }).click();
  await page.getByRole("button", { name: /Anlam/ }).click();
  await expect(
    page.getByText("Bu kelimenin ibaredeki anlamı hangisi?"),
  ).toBeVisible();
});

test("Tenvin elifin üzerinde veya önünde olabilir, ipucu yalnız yanlış harfi gösterir", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "emsile:notebook:1",
      JSON.stringify({
        words: [
          {
            id: "p2_t7",
            passage: 2,
            arabic: "بَابًا",
            gloss: "Bab olarak",
            note: "",
            status: "Öğreniyorum",
          },
        ],
        notes: {},
      }),
    ),
  );
  await page.goto("./#metin/defter");
  for (const letter of ["4. harf ا", "3. harf ب"]) {
    await page.getByRole("button", { name: /Harekeleme/ }).click();
    await page.getByRole("button", { name: letter }).click();
    await page.getByRole("button", { name: "İki fetha", exact: true }).click();
    const check = page.getByRole("button", { name: "Kontrol et" });
    await check.click();
    await expect(page.getByRole("status")).toContainText("1. harfin");
    await page.getByRole("button", { name: "Fetha", exact: true }).click();
    await check.click();
    await expect(page.getByRole("status")).toHaveText("Doğru!");
    await page.getByText("Sonucu gör").click();
    await page.getByText("Yeni çalışma").click();
  }
});

test("Eski vezin kartı aynı kelimenin yeni anlam kartından bağımsız kalır", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2027-01-08T12:00:00Z"));
  await page.addInitScript(() => {
    localStorage.setItem(
      "emsile:notebook:1",
      JSON.stringify({
        words: [
          {
            id: "p12_t2",
            passage: 12,
            arabic: "حَسُنَ",
            gloss: "Güzel oldu",
            note: "",
            status: "Öğreniyorum",
          },
        ],
        notes: {},
      }),
    );
    if (!localStorage.getItem("emsile:word-review:1"))
      localStorage.setItem(
        "emsile:word-review:1",
        JSON.stringify({
          p12_t2: { mode: "pattern", level: 1, due: "2027-01-08" },
        }),
      );
  });
  await page.goto("./#metin/defter");
  await page.getByRole("button", { name: /Anlam/ }).click();
  await page.getByRole("button", { name: "Güzel oldu", exact: true }).click();
  const cards = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("emsile:word-review:1")!),
    );
  expect(await cards()).toEqual({
    "p12_t2:pattern": { mode: "pattern", level: 1, due: "2027-01-08" },
    "p12_t2:gloss": { mode: "gloss", level: 0, due: "2027-01-09" },
  });
  await page.clock.setFixedTime(new Date("2027-01-09T12:00:00Z"));
  await page.goto("./#metin/tekrar");
  await expect(page.getByText("Bugün 2 alıştırma")).toBeVisible();
  await page.getByRole("button", { name: "Tekrara başla" }).click();
  await page.getByRole("button", { name: "فَعُلَ", exact: true }).click();
  await page.getByText("Sonraki soru").click();
  await expect(
    page.getByText("Bu kelimenin ibaredeki anlamı hangisi?"),
  ).toBeVisible();
  expect(await cards()).toEqual({
    "p12_t2:pattern": { mode: "pattern", level: 2, due: "2027-01-16" },
    "p12_t2:gloss": { mode: "gloss", level: 0, due: "2027-01-09" },
  });
});
