import { test, expect } from "@playwright/test";
import { forms } from "../app/data";

test("Fiil, çekim seçimi ve yer imi sayfa geçişlerinde korunur", async ({
  page,
}) => {
  await page.goto("./#cekimler/mazi/malum/0");
  await page.getByLabel("Fiil", { exact: true }).selectOption("fataha");
  await expect(page.locator(".meaning [lang=ar]")).toHaveText("فَتَحَ");
  await page.getByLabel("Çekim grubu").selectOption("muzari");
  await expect(page.locator(".meaning [lang=ar]")).toHaveText("يَفْتَحُ");
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await page.getByLabel("Kaydedilenler").click();
  await page.locator(".rows").getByText("يَفْتَحُ", { exact: true }).click();
  await expect(page.getByLabel("Fiil", { exact: true })).toHaveValue("fataha");
  await page.getByRole("link", { name: "Çoktan seçmeli" }).click();
  await expect(
    page.locator(".setup").getByLabel("Fiil", { exact: true }),
  ).toHaveValue("fataha");
  await expect(page.getByLabel("Çekim grubu")).toHaveValue("muzari");
});

test("Yeni fiiller eklenince eski zamir turunun hücreleri taşınır", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const order = Array.from({ length: 14 }, (_, i) => 339 + i);
    localStorage.setItem(
      "emsile:progress:1",
      JSON.stringify({
        last: "pratik/tablo",
        round: {
          returnTo: "",
          category: "zamirler",
          voice: "independent",
          mode: "tablo",
          title: "Ayrı zamirler",
          order,
          cursor: 0,
          answers: order.slice(0, 5),
          errors: 0,
          matchType: "meaning",
          placed: { 339: 339 },
          questions: [],
        },
      }),
    );
  });
  await page.goto("./#pratik/tablo");
  await expect(page.locator(".pool button")).toHaveCount(13);
  await expect(page.locator("td button:disabled")).toContainText("هُمْ");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("emsile:progress:1")!).round.order[0],
      ),
    )
    .toBe(forms.length);
});

test("Harekesiz arama, kelimeye gitme ve yer imi", async ({ page }) => {
  await page.goto("./#ara");
  const input = page.getByRole("searchbox");
  await input.fill("نصر");
  await expect(page.locator('a[href="#cekimler/mazi/malum/0"]')).toBeVisible();
  await page.getByRole("button", { name: "İbare", exact: true }).click();
  await page.locator('a[href="#ibare/3/p3_t6"]').click();
  await expect(page.locator(".analysis:visible")).toContainText("ن ص ر");
  await expect(page.locator('.passage [aria-pressed="true"]')).toContainText(
    "نَصَرَ",
  );
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await page.getByLabel("Kaydedilenler").click();
  await expect(page.locator('a[href="#ibare/3/p3_t6"]')).toContainText("نَصَرَ");
});

test("Bozuk tur, eski ilerlemeyi ve iki farklı çekim kaydını etkilemez", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "emsile:progress:1",
      JSON.stringify({
        lessons: ["mazi"],
        last: "dersler/mazi",
        read: [3],
        round: { mode: "secim" },
        saved: ["cekimler/mazi/malum/0", "cekimler/mazi/malum/1"],
      }),
    ),
  );
  await page.goto("./");
  await expect(page.getByText("Sonraki ders")).toHaveAttribute(
    "href",
    "#dersler/muzari",
  );
  await page.getByLabel("Kaydedilenler").click();
  await expect(page.locator(".rows [lang=ar]")).toHaveText(["نَصَرَ", "نَصَرَا"]);
});
