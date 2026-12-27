import { test, expect } from "@playwright/test";
test.use({ serviceWorkers: "allow" });

test("Tema korunur ve okunmamış pasaj internet olmadan açılır", async ({
  page,
  context,
}) => {
  await page.goto("./");
  const settings = page.getByRole("button", {
    name: "Görünüm ve çevrimdışı kullanım",
  });
  await expect(page.locator("main")).toHaveAttribute("data-ready", "true");
  await settings.click();
  await page.getByRole("button", { name: "Sepya" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "sepia");
  await page.getByRole("button", { name: "Koyu" }).click();
  await expect(page.getByText("Çevrimdışı kullanıma hazır")).toBeVisible({
    timeout: 15000,
  });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("./#ibare/61");
  await expect(page.locator(".passage button").first()).toBeVisible();
  await page.goto("./#ara");
  await page.getByRole("searchbox").fill("نصر");
  await expect(page.locator('a[href="#ibare/3/p3_t6"]')).toBeVisible();
  await page.goto("./#hakkinda");
  await expect(
    page.getByRole("heading", { name: "Hakkında ve Kaynaklar" }),
  ).toBeVisible();
  for (const file of ["emsile", "bina"]) {
    const link = page.locator('a[href$="/' + file + '.pdf"]');
    const signature = await link.evaluate(async (el: HTMLAnchorElement) => {
      const pdf = await (await fetch(el.href)).blob();
      return pdf.slice(0, 5).text();
    });
    expect(signature).toBe("%PDF-");
  }
});
