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
  await page.getByRole("button", { name: "1. harf ن" }).click();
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
  await page.getByRole("button", { name: "فَعُلَ", exact: true }).click();
  await expect(page.getByText("Güzel oldu", { exact: true })).toBeVisible();
  await page.getByText("Sonucu gör").click();
  await page.getByText("Yeni çalışma").click();
  await page.getByRole("button", { name: /Kök bulma/ }).click();
  await expect(page.getByText("Bu kelimenin kökü hangisi?")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /Anlam/ }).click();
  await expect(
    page.getByText("Bu kelimenin ibaredeki anlamı hangisi?"),
  ).toBeVisible();
});
