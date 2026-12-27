import { test, expect, type Page } from "@playwright/test";
import { forms, categories, entries, group, passages } from "../app/data";

const state = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("emsile:progress:1")!));
async function fits(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
async function capture(page: Page, path: string) {
  await expect(async () => {
    await page.screenshot({ path, animations: "disabled" });
  }).toPass({ timeout: 5000 });
}
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  await page.goto("./");
  await expect(page.locator("main")).toHaveAttribute("data-ready", "true");
});

test("ders, kayıt ve devam", async ({ page }, info) => {
  await fits(page);
  await capture(page, info.outputPath("home.png"));
  await page.getByText("24 sîgayı gör").click();
  await expect(page.locator(".muRow")).toHaveCount(24);
  await page.locator(".muRow").first().click();
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await page.getByText("Dersi tamamla").click();
  await page.locator(".brand").click();
  await page.reload();
  await expect(page.getByText("Devam et")).toHaveAttribute(
    "href",
    "#dersler/mazi",
  );
  expect((await state(page)).lessons).toEqual(["mazi"]);
  await page.getByLabel("Kaydedilenler").click();
  await expect(page.getByText("Fiil-i Mâzi")).toBeVisible();
});
test("çekimler ve zamirler", async ({ page }) => {
  await page.locator(".area.cekimler").click();
  await page.getByText("Meçhul", { exact: true }).click();
  await page.locator("td a").first().click();
  await expect(page.locator(".meaning span")).toHaveText("نُصِرُوا");
  await page.getByText("Şahıs zamirleri").click();
  await page.getByText("Bitişik", { exact: true }).click();
  await expect(page.locator("td a")).toHaveCount(14);
  await fits(page);
});
test("ibare, tahlil ve tercüme", async ({ page }, info) => {
  await page.locator(".area.ibare").click();
  await page.getByText("1. pasaj", { exact: true }).click();
  await page.locator(".passage button").nth(1).click();
  await expect(page.locator(".analysis:visible")).toContainText("Özel isim");
  if (info.project.name === "phone")
    await page.locator(".analysis").getByLabel("Kapat").click();
  await page.getByText("Harekeler").click();
  await expect(page.locator(".passage button").first()).toHaveText("بسم");
  await page.getByText("Kırık mana").click();
  await expect(page.locator(".passage small").first()).toHaveText(
    "İsim ile, adıyla",
  );
  await page.getByText("Kırık mana").click();
  await page.getByLabel("Pasaj", { exact: true }).selectOption("3");
  await page.getByText("Tercüme", { exact: true }).click();
  await expect(page.locator(".translation")).toContainText("Birinci babın");
  await page
    .locator(".passage button")
    .filter({ hasText: "نَصَرَ" })
    .first()
    .click();
  await expect(page.locator(".analysis:visible")).toContainText("ن ص ر");
  await fits(page);
  await capture(page, info.outputPath("reader.png"));
  if (info.project.name === "phone")
    await page.locator(".analysis").getByLabel("Kapat").click();
  await page.getByText("Okudum").click();
  await page.reload();
  await expect(page.getByText("Tamamlandı")).toBeVisible();
});
test("yanlış cevap, devam ve sonuç", async ({ page }) => {
  await page.locator(".area.pratik").click();
  await page.getByText("Çoktan seçmeli", { exact: true }).click();
  await page.getByText("Başla", { exact: true }).click();
  await expect(page.locator(".quiz")).toBeVisible();
  const questions = (await state(page)).round.questions;
  const wrong = questions[0].options.find(
    (s: string) => s !== questions[0].answer,
  );
  await page.getByText(wrong, { exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Tekrar dene.");
  await page.reload();
  for (const q of questions) {
    await page.getByText(q.answer, { exact: true }).click();
    if (q === questions[0]) await page.reload();
    await page.getByText(/Sonraki soru|Sonucu gör/).click();
  }
  await expect(page.getByText("Çalışma tamamlandı")).toBeVisible();
  expect(await state(page)).toMatchObject({
    correct: questions.length,
    attempts: questions.length + 1,
  });
});
test("beş tur eşleştirme", async ({ page }) => {
  await page.locator(".area.pratik").click();
  await page.getByText("Eşleştirme", { exact: true }).click();
  await page.getByText("Başla", { exact: true }).click();
  for (let i = 0; i < entries.length; i++) {
    const left = page.locator(".pairs>div:first-child button:enabled").first();
    const word = await left.innerText();
    const entry = entries.find((e) => e.arabic === word)!;
    await left.click();
    await page.getByText(entry.meaning, { exact: true }).click();
  }
  await expect(page.getByText("Çalışma tamamlandı")).toBeVisible();
});
test("tabloyu doldur", async ({ page }, info) => {
  await page.goto("./#pratik/tablo/masdar");
  await page.getByText("Başla", { exact: true }).click();
  for (const [i, f] of group("masdar").items.entries()) {
    const token = page.locator(".pool button").filter({ hasText: f.arabic });
    const cell = page.getByRole("button", { name: f.label, exact: true });
    if (i === 0 && info.project.name === "desktop") await token.dragTo(cell);
    else {
      await token.click();
      await cell.click();
    }
  }
  await expect(page.getByText("Çalışma tamamlandı")).toBeVisible();
});
test("kaydedilmiş tur ve yeni konu seçimi", async ({ page }) => {
  await page.locator(".area.cekimler").click();
  await page.getByText("Tabloyu doldur", { exact: true }).click();
  await page
    .locator(".setup")
    .getByLabel("Çekim grubu")
    .selectOption("ismFail");
  await page.getByLabel("Kırık çoğulları dahil et").uncheck();
  await page.getByText("Başla", { exact: true }).click();
  await expect(page.locator(".pool button")).toHaveCount(6);
  await page.locator(".brand").click();
  await page.getByRole("link", { name: "Devam et", exact: true }).click();
  await expect(page.locator(".pool button")).toHaveCount(6);
  await page.getByText("Konuyu değiştir").click();
  await page.getByText("Bitişik zamir", { exact: true }).click();
  await page.getByText("Başla", { exact: true }).click();
  await expect(page.locator(".pool button")).toHaveCount(14);
  await fits(page);
});
test("bütün çekim hücreleri ve pasaj dosyaları", async ({ page, request }) => {
  test.setTimeout(90000);
  expect(forms.filter((f) => f.verb === "nasara")).toHaveLength(339);
  for (const c of categories) {
    for (const v of group(c.id).voices) {
      await page.goto("./#cekimler/" + c.id + "/" + v);
      await expect(page.getByLabel("Çekim grubu")).toHaveValue(c.id);
      await expect(page.locator("td a,.broken a")).toHaveCount(
        group(c.id, v).items.length,
      );
      await fits(page);
    }
  }
  for (const p of passages) {
    const res = await request.get("passages/" + p.file);
    expect((await res.json()).tokens.length).toBeGreaterThan(0);
  }
});
