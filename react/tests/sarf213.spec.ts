import { expect, test, type Page } from "@playwright/test";
import { cases, caseById, fillPattern, ruleNames } from "../app/sarf-lab-data";
import { group, verbCatalog } from "../app/data";
import { isLearningData } from "../app/learning";

test("Katalog, başlangıç kalıpları ve takdirî basamaklar eşleşir", () => {
  expect(cases).toHaveLength(203);
  expect(caseById.size).toBe(cases.length);
  expect(verbCatalog).toHaveLength(100);
  for (const v of verbCatalog) {
    expect(caseById.get(v.id + "/mazi")?.final).toBe(v.past.normalize());
    expect(caseById.get(v.id + "/muzari")?.final).toBe(v.present.normalize());
  }
  for (const c of cases) {
    expect(c.base).toBe(fillPattern(c.verb.root, c.pattern));
    expect(new Set(c.question.choices).size, c.id).toBe(3);
    if (c.table) {
      const [, category, voice, index] = c.table.split("/");
      const row = group(category, voice, c.verb.id).items[Number(index)];
      expect([c.final, c.meaning]).toEqual([row.arabic, row.meaning]);
    }
    let previous = c.base;
    for (const step of c.changes) {
      for (const i of step.from)
        expect(i).toBeLessThan(previous.match(/\P{M}/gu)!.length);
      for (const i of step.to)
        expect(i).toBeLessThan(step.result.match(/\P{M}/gu)!.length);
      previous = step.result;
    }
    expect(previous.normalize()).toBe(c.final);
  }
  for (const [id, ...forms] of [
    ["qala/mazi", "قَوَلَ", "قَالَ"],
    ["qala/muzari", "يَقْوُلُ", "يَقُولُ"],
    ["waada/muzari", "يَوْعِدُ", "يَعِدُ"],
    ["waqa/muzari", "يَوْقِيُ", "يَقِيُ", "يَقِي"],
    ["madda/muzari", "يَمْدُدُ", "يَمُدْدُ", "يَمُدُّ"],
    ["akhadha/ben", "أَأْخُذُ", "آخُذُ"],
    ["sabara/iftial", "اِصْتَبَرَ", "اِصْطَبَرَ"],
    ["waada/iftial", "اِوْتَعَدَ", "اِتْتَعَدَ", "اِتَّعَدَ"],
  ]) {
    const c = caseById.get(id)!;
    expect(
      [c.base, ...c.changes.map((s) => s.result)].map((s) => s.normalize()),
    ).toEqual(forms.map((s) => s.normalize()));
  }
});

const round = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("emsile:sarf-round:1")!));
test("İ‘lâl, harf eşleştirme, kök arama ve çekime dönüş", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: /Sarf Laboratuvarı/ }).click();
  const work = page.getByRole("region", { name: "Kelimenin oluşumu" });
  await expect(work).toContainText("قَوَلَ");
  await work.getByRole("button", { name: "Üçüncü kök harfi ل" }).click();
  await expect(work.locator("mark").last()).toHaveText("لَ");
  await work.getByText("Değişimi gör").click();
  await expect(work).toContainText("قَالَ");
  await expect(work).toContainText("O dedi.");
  await page.getByRole("button", { name: /Fiil seç/ }).click();
  const dialog = page.getByRole("dialog", { name: "Fiil seçimi" });
  await expect(dialog.getByRole("link")).toHaveCount(100);
  await dialog.getByRole("searchbox").fill("ص ب ر");
  await dialog.getByLabel("Kurala göre süz").selectOption("ibdal");
  await dialog.getByRole("link").click();
  await expect(page).toHaveURL(/#sarf\/sabara\/iftial$/);
  await work.getByText("Değişimi gör").click();
  await expect(work).toContainText("اِصْطَبَرَ");
  await page.getByRole("link", { name: "Muzâri", exact: true }).click();
  await page.getByText("Çekim tablosu", { exact: true }).click();
  await expect(page).toHaveURL(/#cekimler\/muzari\/malum\/0\/sabara$/);
  await page.getByRole("link", { name: "Sarf Laboratuvarı" }).click();
  await expect(page).toHaveURL(/#sarf\/sabara\/muzari$/);
});

test("Beş farklı konu, tek puan, adımlardan dönüş ve yanlışları tekrar", async ({
  page,
}) => {
  await page.goto("./#sarf/sina/qala/mazi");
  await expect(page.getByText("Soru 1 / 5")).toBeVisible();
  const initial = await round(page);
  expect(
    new Set(initial.ids.map((id: string) => caseById.get(id)!.rule)),
  ).toEqual(new Set(Object.keys(ruleNames)));
  await page.reload();
  await expect(page.getByText("Soru 1 / 5")).toBeVisible();
  expect(await round(page)).toEqual(initial);
  for (const [i, id] of initial.ids.entries()) {
    const item = caseById.get(id)!;
    await page
      .getByRole("button", {
        name: item.question.choices[i === 0 ? 1 : 0],
        exact: true,
      })
      .click();
    if (i === 1) {
      await page.getByText("Adımları incele").click();
      await page.getByRole("link", { name: /Soru 2 .*Devam et/ }).click();
      await page.reload();
      await expect(page.getByRole("status")).toHaveText("Doğru!");
    }
    await page
      .getByRole("button", { name: i === 4 ? "Sonucu gör" : "Sonraki soru" })
      .click();
  }
  await expect(page.getByText("İlk denemede 4 / 5 doğru")).toBeVisible();
  expect(await round(page)).toBeNull();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("emsile:learning:1")!),
  );
  expect(isLearningData(data)).toBeTruthy();
  expect(Object.keys(data.results)).toHaveLength(5);
  expect(data.results["lab:ilal"]).toBe("0");
  await page.getByText("Yanlışları tekrar çalış").click();
  await expect(page.getByText("Soru 1 / 1")).toBeVisible();
  await page.getByText("Elife", { exact: true }).click();
  await page.getByText("Sonucu gör").click();
  await expect(page.getByText("İlk denemede 1 / 1 doğru")).toBeVisible();
  await page.getByText("Günlük planım").click();
  await expect(page.getByText(/Bugün 6 soru/)).toBeVisible();
});

test("Vâv düştükten sonra teskîn son yâ üzerinde gösterilir", async ({
  page,
}) => {
  await page.goto("./#sarf/waqa/muzari");
  const work = page.getByRole("region", { name: "Kelimenin oluşumu" });
  await work.getByText("Değişimi gör").click();
  await expect(work.locator("mark").last()).toHaveText("وْ");
  await work.getByText("Son biçimi gör").click();
  await expect(work.locator("mark").last()).toHaveText("ي");
  await expect(work).toContainText("O koruyor.");
});

test("Bozuk tur yok sayılır ve bırakılan tur temizlenir", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "emsile:sarf-round:1",
      JSON.stringify({ start: "", ids: ["invalid"], step: 0 }),
    ),
  );
  await page.goto("./#sarf/sina");
  await expect(page.getByText("Soru 1 / 5")).toBeVisible();
  await page.getByText("Turu bırak").click();
  await expect(page).toHaveURL(/#sarf$/);
  expect(await round(page)).toBeNull();
});
