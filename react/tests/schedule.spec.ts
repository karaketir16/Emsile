import { expect, test, type Page } from "@playwright/test";
import { forms, group } from "../app/data";
import type { Progress } from "../app/progress";
import {
  dueIds,
  nextReviewDate,
  recordAnswer,
  restoreSchedule,
  type Schedule,
} from "../app/schedule";

test("Doğru cevap aralıkları artırır, aynı gün tekrarı ve düzeltme artırmaz", () => {
  const first = new Date(2026, 11, 31, 23, 59);
  let cards: Schedule = recordAnswer({}, 0, true, first);
  expect(cards[0]).toEqual({ level: 0, due: "2027-01-01" });
  expect(dueIds(cards, first)).toEqual([]);
  expect(nextReviewDate(cards, first)).toBe("2027-01-01");
  for (const [level, interval] of [3, 7, 14, 30, 30].entries()) {
    const day = new Date(cards[0].due + "T00:01:00");
    expect(dueIds(cards, day)).toEqual([0]);
    cards = recordAnswer(cards, 0, true, day);
    const due = new Date(day);
    due.setDate(day.getDate() + interval);
    expect(cards[0].level).toBe(Math.min(level + 1, 4));
    expect(new Date(cards[0].due + "T00:01:00")).toEqual(due);
    expect(recordAnswer(cards, 0, true, day)).toEqual(cards);
  }
  const wrongDay = new Date(cards[0].due + "T14:00:00");
  const reset = recordAnswer(cards, 0, false, wrongDay);
  expect(reset[0].level).toBe(0);
  expect(recordAnswer(reset, 0, true, wrongDay)).toEqual(reset);
  expect(
    restoreSchedule({
      ...reset,
      1: { level: 1, due: "2027-02-29" },
      2: null,
      3: { level: 9, due: "2027-03-03" },
      [forms.length]: reset[0],
    }),
  ).toEqual(reset);
});

async function state(page: Page): Promise<Progress> {
  return page.evaluate(() =>
    JSON.parse(localStorage.getItem("emsile:progress:1")!),
  );
}
test("İkinci bab sorusu aynı fiille ertesi gün gelir ve tur yenilemede korunur", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2027-01-08T12:00:00Z"));
  await page.goto("./#pratik/aralikli");
  await expect(page.getByText("İlk tekrarını planla")).toBeVisible();
  await page.goto("./#pratik/secim/mazi/malum/daraba");
  const setup = page.locator(".setup");
  await expect(setup.getByLabel("Fiil", { exact: true })).toHaveValue("daraba");
  const start = setup.getByRole("button", { name: "Başla", exact: true });
  await start.click();
  const quiz = page.locator(".quiz");
  await expect(quiz).toBeVisible();
  const first = (await state(page)).round!.questions[0];
  const id = first.formId!;
  expect(forms[id].verb).toBe("daraba");
  await quiz.getByText(first.answer, { exact: true }).click();
  await expect(quiz.getByText(/9 Ocak 2027/)).toBeVisible();
  await page.goto("./#pratik/aralikli");
  await expect(setup.getByText(/9 Ocak 2027/)).toBeVisible();
  await page.clock.setFixedTime(new Date("2027-01-09T12:00:00Z"));
  await page.reload();
  await expect(setup.getByText("Bugün 1 çekim")).toBeVisible();
  await start.click();
  await expect(quiz).toBeVisible();
  const review = (await state(page)).round!;
  expect(review.questions).toHaveLength(1);
  const q = review.questions[0];
  expect(q.formId).toBe(id);
  const candidates = group("mazi", "malum", "daraba").items;
  for (const option of q.options)
    expect(
      candidates.some(
        (item) => option === (q.arabic ? item.meaning : item.arabic),
      ),
    ).toBe(true);
  await quiz.getByText(q.answer, { exact: true }).click();
  await expect(quiz.getByText(/12 Ocak 2027/)).toBeVisible();
  await page.reload();
  await quiz.getByText("Sonucu gör").click();
  await expect(setup.getByText(/12 Ocak 2027/)).toBeVisible();
  expect((await state(page)).schedule[id]).toEqual({
    level: 1,
    due: "2027-01-12",
  });
});

test("Lâzım fiilde meçhul kapanır ve tablo fiil seçimini korur", async ({
  page,
}) => {
  await page.goto("./#pratik/tablo/mazi/mechul/daraba");
  const setup = page.locator(".setup");
  await setup.getByLabel("Fiil", { exact: true }).selectOption("hasuna");
  await expect(setup.getByRole("button", { name: "Meçhul" })).toHaveCount(0);
  await setup.getByRole("button", { name: "Başla", exact: true }).click();
  await expect(page.locator(".pool button")).toHaveCount(14);
  await page.reload();
  await expect(page.locator(".pool button")).toHaveCount(14);
  expect((await state(page)).round).toMatchObject({
    verb: "hasuna",
    voice: "malum",
  });
});
