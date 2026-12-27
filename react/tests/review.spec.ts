import { expect, test, type Page } from "@playwright/test";
import type { Progress } from "../app/progress";

function progress(page: Page): Promise<Progress> {
  return page.evaluate(() =>
    JSON.parse(localStorage.getItem("emsile:progress:1")!),
  );
}

test("yanlışlar listesi tekilleşir ve yalnızca tekrar turunda temizlenir", async ({
  page,
}) => {
  await page.goto("./#pratik/tekrar");
  await expect(page.getByText("Tekrar listen boş")).toBeVisible();
  await page.getByRole("link", { name: "Çoktan seçmeli çalış" }).click();
  await page.getByLabel("Çekim grubu").selectOption("masdar");
  const start = page.getByRole("button", { name: "Başla", exact: true });
  await start.click();
  const quiz = page.locator(".quiz");
  await expect(quiz).toBeVisible();
  const questions = (await progress(page)).round!.questions;
  const first = questions[0];
  const wrong = first.options.find((s) => s !== first.answer)!;
  await quiz.getByText(wrong, { exact: true }).click();
  await expect(quiz.getByText("İpucu")).toBeVisible();
  await expect(quiz.locator("[aria-pressed=true]")).toHaveCount(0);
  await page.reload();
  await expect(quiz.getByText("İpucu")).toBeVisible();
  await quiz.getByText(wrong, { exact: true }).click();
  await expect.poll(async () => (await progress(page)).attempts).toBe(2);
  expect((await progress(page)).review).toEqual([first.formId]);
  for (const q of questions) {
    await quiz.getByText(q.answer, { exact: true }).click();
    const comparison = quiz.getByRole("region", {
      name: "Cevap karşılaştırması",
    });
    if (q === first) {
      await expect(comparison).toContainText(wrong);
      await expect(comparison).toContainText(first.answer);
    } else await expect(comparison).toHaveCount(0);
    await quiz.getByText(/Sonraki soru|Sonucu gör/).click();
  }
  await page.getByRole("link", { name: "Yanlışlarımı çalış (1)" }).click();
  await start.click();
  await expect(quiz).toBeVisible();
  const review = (await progress(page)).round!;
  expect(review.questions).toHaveLength(1);
  const question = review.questions[0];
  expect(question.formId).toBe(first.formId);
  expect(question.options.length).toBeGreaterThan(1);
  await quiz
    .getByText(
      question.options.find((s) => s !== question.answer)!,
      { exact: true },
    )
    .click();
  await expect(quiz.getByText("İpucu")).toBeVisible();
  expect((await progress(page)).review).toEqual([first.formId]);
  await quiz.getByText(question.answer, { exact: true }).click();
  await expect(
    quiz.getByText("Bu çekim tekrar listenden çıktı."),
  ).toBeVisible();
  await page.reload();
  await expect(
    quiz.getByRole("region", { name: "Cevap karşılaştırması" }),
  ).toBeVisible();
  await quiz.getByText("Sonucu gör").click();
  await expect(
    page.getByText("Tekrar listendeki tüm çekimleri doğru yanıtladın."),
  ).toBeVisible();
  expect(await progress(page)).toMatchObject({
    review: [],
    attempts: 7,
    correct: 4,
  });
});

test("Kayıtlı tur güncel Türkçe anlamla açılır, cinsiyet ayrımı ve sıra korunur", async ({
  page,
}) => {
  await page.goto("./#pratik/secim");
  await page.getByLabel("Çekim grubu").selectOption("mazi");
  await page.getByRole("button", { name: "Başla", exact: true }).click();
  await expect(page.locator(".quiz")).toBeVisible();
  const round = (await progress(page)).round!;
  await page.evaluate(() => {
    const key = "emsile:progress:1";
    const saved = JSON.parse(localStorage.getItem(key)!);
    delete saved.round.questionVersion;
    saved.round.cursor = 1;
    saved.round.questions[1] = {
      formId: 0,
      prompt: "O (erkek) yardım etti.",
      arabic: false,
      answer: "نَصَرَ",
      options: ["نَصَرَ", "نَصَرَتْ"],
    };
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.reload();
  const quiz = page.locator(".quiz");
  await expect(quiz.getByRole("heading")).toHaveText(
    "O yardım etti. (müzekker)",
  );
  await expect(quiz.getByText("نَصَرَتْ", { exact: true })).toHaveCount(0);
  const current = (await progress(page)).round!;
  expect(current.cursor).toBe(1);
  expect(current.order).toEqual(round.order);
  await quiz.getByText("نَصَرَ", { exact: true }).click();
  await expect(quiz.getByText("Sonraki soru")).toBeVisible();
});
