import { expect, test } from "@playwright/test";
import { forms, verbCatalog, group } from "../app/data";

test("Katalogdan yüz fiilin tamamı seçilebilir", async ({ page }) => {
  expect(verbCatalog).toHaveLength(100);
  expect(new Set(verbCatalog.map((v) => v.id)).size).toBe(100);
  expect(new Set(verbCatalog.map((v) => v.root)).size).toBe(100);
  for (const v of verbCatalog) {
    for (const category of ["mazi", "muzari"]) {
      const list = group(category, "malum", v.id).items;
      expect(list).toHaveLength(14);
      expect(list.every((f) => forms[f.id].verb === v.id)).toBe(true);
    }
  }
  await page.goto("./#fiiller");
  const rows = page.locator("main section a");
  await expect(rows).toHaveCount(100);
  await page.getByLabel("Fiil türü").selectOption("Ecvef");
  await expect(rows).toHaveCount(1);
  await rows.first().click();
  await expect(page.locator(".meaning [lang=ar]")).toHaveText("قَالَ");
  await page.getByText("Ecvef · Çekim kuralı").click();
  await expect(page.locator(".verbNote p")).toContainText("قُلْتُ");
  await expect(
    page.getByRole("link", { name: "1. babı incele" }),
  ).toHaveAttribute("href", "#bablar/nasara");
  await page.getByRole("link", { name: "Fiil seç" }).click();
  await page.getByRole("searchbox").fill("ك ت ب");
  await expect(rows).toHaveCount(1);
  await rows.first().click();
  await expect(page.locator(".meaning [lang=ar]")).toHaveText("كَتَبَ");
  await expect(page.locator(".actions a.primary")).toHaveAttribute(
    "href",
    "#pratik/tablo/mazi/malum/kataba",
  );
});
test("Önceki yayında çözülen zamirler ve tekrar kartları yeni katalogda korunur", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const order = Array.from({ length: 14 }, (_, i) => 1469 + i);
    localStorage.setItem(
      "emsile:progress:1",
      JSON.stringify({
        formCount: 1469,
        schedule: { 400: { level: 1, due: "2027-04-30" } },
        review: [400],
        round: {
          category: "zamirler",
          voice: "independent",
          title: "Ayrı zamirler",
          mode: "tablo",
          returnTo: "",
          errors: 0,
          answers: order.slice(0, 5),
          cursor: 0,
          order,
          placed: { 1469: 1469 },
          questions: [],
        },
      }),
    );
  });
  await page.goto("./#pratik/tablo");
  await expect(page.locator("td button:disabled")).toContainText("هُمْ");
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("emsile:progress:1")!),
  );
  expect(stored.schedule[400].level).toBe(1);
  expect(stored.review).toEqual([400]);
  expect(stored.round.order[0]).toBe(forms.length);
});
