import { expect, test, type Page } from "@playwright/test";

function round(page: Page) {
  return page.evaluate(() =>
    JSON.parse(localStorage.getItem("emsile:text-round:1") ?? "null"),
  );
}
function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

test("Tahlil ve yenileme soru sırasını, ipucunu ve tek puanı korur", async ({
  page,
}) => {
  await page.goto("./#metin");
  await button(page, "Güncellenen 5 vezni çalış").click();
  const start = await round(page);
  expect(start.questions).toHaveLength(5);
  const first = start.questions[0];
  const wrong = first.choices.find((c: string) => c !== first.solution);
  await button(page, wrong).click();
  await expect(page.getByRole("status")).toContainText("Tekrar dene");
  await page.reload();
  await expect(button(page, wrong)).toHaveAttribute("aria-pressed", "true");
  await button(page, first.solution).click();
  await page.getByRole("link", { name: "Tahlili aç" }).click();
  await page.getByRole("link", { name: /Tura dön/ }).click();
  await expect(page.getByRole("status")).toHaveText("Doğru!");
  await button(page, "Sonraki soru").click();
  await page.reload();
  await expect(page.getByText("2 / 5", { exact: true })).toBeVisible();
  expect(await round(page)).toMatchObject({
    questions: start.questions,
    step: 1,
    missed: [0],
  });
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("emsile:progress:1")!),
    ),
  ).toMatchObject({ attempts: 1, correct: 0 });
  await button(page, "Turu baştan çöz").click();
  expect(await round(page)).toEqual(start);
  await button(page, "Turu bırak").click();
  expect(await round(page)).toBeNull();
});

test("Hareke ve seçili harf saklanır, yanlış tek başına yeniden çalışılır", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("emsile:word-review:1"))
      localStorage.setItem(
        "emsile:word-review:1",
        JSON.stringify({
          "p3_t6:vowels": { mode: "vowels", level: 0, due: "2020-01-01" },
        }),
      );
  });
  await page.goto("./#metin/tekrar");
  await button(page, "Tekrara başla").click();
  await button(page, "Kesre").click();
  await page.reload();
  await expect(button(page, "2. harf ص")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(button(page, "1. harf ن")).toHaveText("نِ");
  await button(page, "Kontrol et").click();
  await page.reload();
  await expect(page.getByRole("status")).toContainText("kısa a sesi");
  await button(page, "Cevabı göster").click();
  await button(page, "Sonucu gör").click();
  await expect(page.getByText("İlk denemede 0 / 1 doğru")).toBeVisible();
  expect(await round(page)).toBeNull();
  await button(page, "Yanlışları tekrar çalış (1)").click();
  await expect(page.getByRole("group", { name: "Harfler" })).toHaveText("نصر");
});

test("Bozuk tur ve kaynak değişimi yeni çalışmayı engellemez", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "emsile:text-round:1",
      '{"version":1,"questions":[null],"source":"mod-root"}',
    ),
  );
  await page.goto("./#metin/mod-root");
  await expect(page.getByRole("button", { name: /Vezin bulma/ })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: /Kök bulma/ }).click();
  await expect(page.getByText("Bu kelimenin kökü hangisi?")).toBeVisible();
  await page.goto("./#metin/12");
  await page.getByRole("button", { name: /Vezin bulma/ }).click();
  expect((await round(page)).source).toBe("12");
});
