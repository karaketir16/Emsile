import { expect, test, type Page } from "@playwright/test";
import { entries, group } from "../app/data";
import type { Round } from "../app/practice";

function results(page: Page) {
  return page.evaluate(
    () => JSON.parse(localStorage.getItem("emsile:learning:1")!).results,
  );
}

test("ortak muzâri biçiminin iki okuması ve ilk deneme korunur", async ({
  page,
}) => {
  await page.goto("./#pratik/secim/muzari");
  await page.getByRole("button", { name: "Başla", exact: true }).click();
  await expect(page.locator(".quiz")).toBeVisible();
  const { items } = group("muzari", "malum");
  const form = items.find(
    (f) => f.person === "first" && f.number === "singular",
  )!;
  const wrong = "تَنْصُرُ";
  await page.evaluate(
    (question) => {
      const key = "emsile:progress:1";
      const saved = JSON.parse(localStorage.getItem(key)!);
      saved.round.questions[0] = question;
      localStorage.setItem(key, JSON.stringify(saved));
    },
    {
      formId: form.id,
      prompt: form.meaning,
      answer: form.arabic,
      options: [wrong, form.arabic],
      arabic: false,
    },
  );
  await page.reload();
  const quiz = page.locator(".quiz");
  await quiz.getByText(wrong, { exact: true }).click();
  await expect(quiz).toContainText("3. şahıs · Tekil · Müennes");
  await expect(quiz).toContainText("2. şahıs · Tekil · Müzekker");
  await expect(quiz).toContainText("1. şahıs · Tekil");
  await page.reload();
  await quiz.getByText(form.arabic, { exact: true }).click();
  const comparison = quiz.getByRole("region", {
    name: "Cevap karşılaştırması",
  });
  await expect(comparison).toContainText("1. harfe");
  await expect(comparison.locator('bdi[lang="ar"][dir="rtl"]')).toHaveCount(2);
  expect((await results(page))["form:muzari:malum:nasara"]).toBe("0");
});

test("eşleştirme ve tabloda düzeltme ayrı deneme sayılmaz", async ({
  page,
}) => {
  const start = page.getByRole("button", { name: "Başla", exact: true });
  const feedback = page.getByRole("region", { name: "Eşleşme açıklaması" });
  await page.goto("./#pratik/eslestir");
  await start.click();
  await expect(page.locator(".pairs")).toBeVisible();
  const round: Round = await page.evaluate(
    () => JSON.parse(localStorage.getItem("emsile:progress:1")!).round,
  );
  const [left, right] = round.order.map((id) => entries[id]);
  const pairs = page.locator(".pairs");
  await pairs.getByText(left.arabic, { exact: true }).click();
  await pairs.getByText(right.meaning, { exact: true }).click();
  await expect(feedback).toContainText(left.label);
  await expect(feedback).toContainText(right.label);
  await page.reload();
  await pairs.getByText(left.arabic, { exact: true }).click();
  await pairs.getByText(left.meaning, { exact: true }).click();
  await expect(feedback).toHaveCount(0);
  await page.goto("./#pratik/tablo/masdar");
  await start.click();
  const [single, dual] = group("masdar").items;
  const cell = page.getByRole("button", { name: single.label, exact: true });
  await page.locator(".pool").getByText(dual.arabic, { exact: true }).click();
  await cell.click();
  await expect(feedback).toContainText("İkil");
  await expect(feedback).toContainText("Tekil");
  await page.locator(".pool").getByText(single.arabic, { exact: true }).click();
  await cell.click();
  await expect(cell).toBeDisabled();
  expect(await results(page)).toMatchObject({
    "practice:tablo": "0",
    "practice:eslestir": "0",
  });
});
