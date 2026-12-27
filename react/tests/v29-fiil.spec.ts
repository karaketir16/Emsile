import { expect, test } from "@playwright/test";
import { verbCatalog, group } from "../app/data";
import { usage } from "../app/verb-context";

test("Her fiilin harekeli bir cümlesi ve Türkçe karşılığı var", () => {
  expect(Object.keys(usage).sort()).toEqual(
    verbCatalog.map((v) => v.id).sort(),
  );
  for (const verb of verbCatalog) {
    const [first, , ...others] = usage[verb.id];
    for (const [arabic, tr] of [first, ...others]) {
      expect(arabic).toMatch(/[َُِ]/u);
      expect(tr).toMatch(/[a-zçğıöşü]/u);
    }
  }
});

test("Örnekler fiille değişir ve zamir tablosuna taşınmaz", async ({
  page,
}) => {
  await page.goto("./#cekimler/mazi/malum/0/rakiba");
  const note = page.locator(".verbContext");
  await expect(note.locator(".guideRows")).toBeHidden();
  await note.locator("summary").click();
  await expect(note).toContainText("Ata binildi.");
  await expect(note.locator("p bdi[dir=rtl]")).toHaveText("الْفَرَسَ");
  await page.getByLabel("Fiil", { exact: true }).selectOption("ghafara");
  await expect(note.locator("summary")).toContainText("affetmek");
  await note.locator("summary").click();
  await expect(note).toContainText("Günahım bağışlandı.");
  await expect(note).not.toContainText("Ata binildi.");
  await page.goto("./#cekimler/zamirler");
  await expect(note).toHaveCount(0);
});

test("Ortak birinci şahıslar yalnız meçhul emir ve nehiyde açıklanır", async ({
  page,
}) => {
  for (const id of ["emrHazir", "emrGaib", "nehyHazir", "nehyGaib"]) {
    const pos = group(id, "mechul", "tabakha").items.findIndex(
      (f) => f.person === "first",
    );
    expect(pos).toBeGreaterThanOrEqual(0);
    await page.goto(`./#cekimler/${id}/mechul/${pos}/tabakha`);
    await expect(page.getByLabel("Çekim grubu")).toHaveValue(id);
    await expect(page.locator(".coverageHint")).toContainText("mütekellimdir");
    await expect(page.locator(".verbContext")).toContainText(
      "Yemek pişirilsin.",
    );
  }
  await page.goto("./#cekimler/emrHazir/malum/0/tabakha");
  await expect(page.locator(".coverageHint")).toHaveCount(0);
});

test("Haber ve yasak ile isim kalıpları bağlama göre açıklanır", async ({
  page,
}) => {
  const note = page.locator(".verbContext");
  await page.goto("./#cekimler/nefyIstikbal/malum/11/laiba");
  await expect(note).toContainText("hem haber hem yasak");
  await expect(note).toContainText("vurgu tercihidir");
  await page.goto("./#cekimler/ismTasgir");
  await expect(note).toContainText("Küçük yardımlar");
  await page.goto("./#cekimler/ismTafdil");
  await expect(note).toContainText("tekil müzekker");
});
