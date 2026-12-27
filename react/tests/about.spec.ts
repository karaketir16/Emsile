import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

async function draft(page: Page) {
  await page.getByText("Hata bildir", { exact: true }).click();
  const link = page.getByRole("link", { name: "GitHub’da taslağı aç" });
  await expect(link).toBeVisible();
  const url = new URL((await link.getAttribute("href"))!);
  expect(url.origin + url.pathname).toBe(
    "https://github.com/karaketir16/Emsile/issues/new",
  );
  return url.searchParams;
}

test("Hakkında sayfası kaynakları, içerik notunu ve sürüm geçmişini gösterir", async ({
  page,
  request,
}) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Hakkında ve Kaynaklar" }).click();
  await expect(page).toHaveURL(/#hakkinda$/);
  await expect(
    page.getByRole("heading", { name: "Hakkında ve Kaynaklar" }),
  ).toBeVisible();
  await expect(page.locator("main ul li")).toHaveCount(7);
  await expect(
    page.getByText(/eser ve derslerden faydalanılmıştır/),
  ).toBeVisible();
  await expect(page.getByText(/yapay zekâ desteğinden/)).toBeVisible();
  await expect(page.locator("blockquote[lang=ar]")).toHaveAttribute(
    "dir",
    "rtl",
  );
  for (const [file, original] of [
    ["emsile", "Emsile_Ders_Notu_Zafer_ESEN_01.01.2025.pdf"],
    ["bina", "البناء والأساس.pdf"],
  ]) {
    const href = "/Emsile/passages/" + file + ".pdf";
    await expect(page.locator('a[href="' + href + '"]')).toBeVisible();
    const pdf = await request.get(href);
    expect(pdf.headers()["content-type"]).toContain("application/pdf");
    expect(
      (await pdf.body()).equals(
        readFileSync(resolve(__dirname, "../../docs", original)),
      ),
    ).toBe(true);
  }
  await page.getByText(/Sürüm geçmişi/).click();
  await expect(page.locator("main ol li").first()).toContainText("2.9.1");
  await expect(page.locator("main ol li").last()).toContainText("2.1–2.3");
  const params = await draft(page);
  expect(params.get("body")).toContain("Emsile 2.9.1");
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("Hata taslağı aktif kelimeyi ve terkip katmanını izler, kişisel not taşımaz", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "emsile:notebook:1",
      JSON.stringify({ words: [], notes: { 1: "Kişisel notum" } }),
    ),
  );
  await page.goto("./#ibare/1/p1_t1");
  const word = await draft(page);
  expect(word.get("title")).toContain("Kelime · بِسْمِ");
  expect(word.get("body")).toContain("#ibare/1/p1_t1");
  await page.getByRole("button", { name: /Terkip ·/ }).click();
  const phrase = await draft(page);
  expect(phrase.get("body")).toContain("p1_g1_2");
  await page.getByRole("button", { name: "Genişlet", exact: true }).click();
  const wider = await draft(page);
  expect(wider.get("body")).toContain("p1_g1_4");
  for (const p of [word, phrase, wider])
    expect([...p.values()].join(" ")).not.toContain("Kişisel notum");
});
