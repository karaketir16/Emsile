import { expect, test } from "@playwright/test";
import { forms, group, entries, categories } from "../app/data";
import { reviewId, restoreFormSchedule } from "../app/schedule";

test("Güncellenen beş vezin doğru puanlanır ve her biri kendi tahliline gider", async ({
  page,
}) => {
  const answers = new Map([
    ["تَكُونُ", ["تَفْعُلُ", "52/p52_t40a"]],
    ["الْمُنْحَصِرَ", ["مُنْفَعِل", "56/p56_t5"]],
    ["مُعْتَلٌّ", ["مُفْتَعِل", "57/p57_t28"]],
    ["مُضَاعَفٌ", ["مُفَاعَل", "59/p59_t2"]],
    ["أَعْلَمُ", ["أَفْعَل", "61/p61_t65"]],
  ]);
  await page.goto("./#metin");
  await page.getByRole("button", { name: "Güncellenen 5 vezni çalış" }).click();
  while (answers.size) {
    const word = await page.locator("main [dir=rtl] strong").innerText();
    expect(answers.has(word), word).toBe(true);
    const [answer, target] = answers.get(word)!;
    await page.getByRole("button", { name: answer, exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("Doğru!");
    await expect(
      page.getByRole("link", { name: "Tahlili aç" }),
    ).toHaveAttribute("href", "#ibare/" + target);
    answers.delete(word);
    await page
      .getByRole("button", {
        name: answers.size ? "Sonraki soru" : "Sonucu gör",
      })
      .click();
  }
  await expect(page.getByText("İlk denemede 5 / 5 doğru")).toBeVisible();
});

test("İdğamdan önceki iki vezin de sorulabilir", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "emsile:word-review:1",
      JSON.stringify(
        Object.fromEntries(
          ["p60_t38", "p60_t44"].map((id) => [
            id + ":pattern",
            { mode: "pattern", level: 0, due: "2020-01-01" },
          ]),
        ),
      ),
    ),
  );
  await page.goto("./#metin/tekrar");
  await page.getByRole("button", { name: "Tekrara başla" }).click();
  for (const button of ["Sonraki soru", "Sonucu gör"]) {
    await expect(
      page.getByText("Meczûm fiilin idğamdan önceki veznini bul."),
    ).toBeVisible();
    await page.getByRole("button", { name: "يَفْعُلْ", exact: true }).click();
    await page.getByRole("button", { name: button }).click();
  }
  await expect(page.getByText("İlk denemede 2 / 2 doğru")).toBeVisible();
});

test("Harekelemenin çözümü ile baskı yazımı ayırt edilir", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "emsile:word-review:1",
      JSON.stringify({
        "p54_t38:vowels": { mode: "vowels", level: 0, due: "2020-01-01" },
      }),
    ),
  );
  await page.goto("./#metin/tekrar");
  await page.getByRole("button", { name: "Tekrara başla" }).click();
  for (let i = 0; i < 3; i++)
    await page.getByRole("button", { name: "Fetha", exact: true }).click();
  await page.getByRole("button", { name: "Kontrol et" }).click();
  await page.getByRole("button", { name: "Cevabı göster" }).click();
  await expect(page.getByRole("status")).toHaveText("Öğretim okuması");
  await page.getByRole("link", { name: /54. pasajdaki okuma/ }).click();
  await expect(
    page.locator(".passage").getByText("قَعِسَ", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Harekeler" }).click();
  await expect(page.getByText("Baskı yazımı", { exact: true })).toBeVisible();
  await expect(
    page.locator(".passage").getByText("قَعَسَ", { exact: true }),
  ).toBeVisible();
});

test("Ortak mütekellim satırlarının eski takvimleri tek karta taşınır", () => {
  const shared = forms.filter((f) => reviewId(f.id) !== f.id);
  expect(shared.length).toBe(184);
  const twin = group("emrHazir", "mechul").items.find(
    (f) => f.person === "first",
  )!;
  const id = reviewId(twin.id);
  expect(forms[id].category).toBe("emrGaib");
  const due = { level: 3, due: "2027-01-01" };
  const later = { level: 1, due: "2027-01-05" };
  expect(
    restoreFormSchedule({ [twin.id]: due, [id]: later, 0: later }),
  ).toEqual({ [id]: { ...due, level: 1 }, 0: later });
  expect(restoreFormSchedule({ [twin.id]: due })).toEqual({ [id]: due });
});

test("Ders ve muhtelife başlıkları aynı terimleri kullanır", () => {
  for (const n of [5, 15, 23, 24])
    expect(categories[n - 1].title).toBe(entries[n - 1].label);
});

test("Artık sorulmayan kök ve vezinler diğer tekrarları gizlemez", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const card = { level: 0, due: "2020-01-01" };
    localStorage.setItem(
      "emsile:word-review:1",
      JSON.stringify({
        "p7_t23:pattern": { ...card, mode: "pattern" },
        "p7_t29:root": { ...card, mode: "root" },
        "p7_t23:gloss": { ...card, mode: "gloss" },
      }),
    );
  });
  await page.goto("./");
  await expect(
    page.getByRole("link", { name: /Kelime tekrarı/ }),
  ).toContainText("1 alıştırma");
});

for (const [id, question] of [
  [280, "İş kaç kez"],
  [283, "İş kaç farklı biçimde"],
] as const) {
  test("İkil mastar ipucu · " + question, async ({ page }) => {
    await page.addInitScript(
      (id) =>
        localStorage.setItem(
          "emsile:progress:1",
          JSON.stringify({ review: [id] }),
        ),
      id,
    );
    await page.goto("./#pratik/tekrar");
    await page
      .locator(".setup")
      .getByRole("button", { name: "Başla", exact: true })
      .click();
    const quiz = page.locator(".quiz");
    const form = forms[id];
    await quiz
      .getByRole("button")
      .filter({ hasNotText: form.arabic })
      .filter({ hasNotText: form.meaning })
      .first()
      .click();
    await expect(quiz).toContainText(question);
  });
}
