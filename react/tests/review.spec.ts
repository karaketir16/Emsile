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
