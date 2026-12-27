import { test, expect } from "@playwright/test";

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
