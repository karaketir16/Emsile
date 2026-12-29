import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function download(page: Page) {
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Yedeği indir" }).click();
  const file = await event;
  return JSON.parse(await readFile(await file.path(), "utf8"));
}
async function upload(page: Page, data: unknown) {
  await page.getByLabel("Yedek dosyası", { exact: true }).setInputFiles({
    name: "yedek.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(data)),
  });
}

test.beforeEach(async ({ page }) => {
  await page.goto("./#yedek");
  await expect(page.locator("main")).toHaveAttribute("data-ready", "true");
});

test("Yedek yalnızca onaydan sonra defteri, turu, tekrarları ve ayarları geri getirir", async ({
  page,
}) => {
  await page.goto("./#pratik/secim");
  await page.getByText("Başla", { exact: true }).click();
  await page.goto("./#yedek");
  await page.evaluate(() => {
    localStorage.setItem("private", "unrelated");
    localStorage.setItem(
      "emsile:notebook:1",
      JSON.stringify({
        notes: { 3: "Pasaj notum" },
        words: [
          {
            id: "p3_t6",
            passage: 3,
            arabic: "نَصَرَ",
            gloss: "Yardım etti",
            status: "Öğreniyorum",
            note: "Kelime notum",
          },
        ],
      }),
    );
    localStorage.setItem("emsile:theme", "sepia");
    localStorage.setItem(
      "emsile:reader:1",
      JSON.stringify({
        vowels: false,
        translation: true,
        gloss: false,
        scale: 1.3,
      }),
    );
    localStorage.setItem(
      "emsile:word-review:1",
      JSON.stringify({
        "p3_t6:root": { mode: "root", level: 2, due: "2027-03-02" },
      }),
    );
    localStorage.setItem(
      "emsile:learning:1",
      JSON.stringify({
        track: "Sarf",
        days: {},
        results: { "word:root": "10" },
      }),
    );
    localStorage.setItem("emsile:text-round:1", "transient");
  });
  const file = await download(page);
  expect(JSON.stringify(file)).not.toMatch(/unrelated|transient/);
  expect(file.data.progress.round.mode).toBe("secim");
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage))
      if (key.startsWith("emsile:")) localStorage.removeItem(key);
    for (const id of ["text-round", "ibare-round", "memory", "sarf-round"])
      localStorage.setItem("emsile:" + id + ":1", "current");
  });
  await upload(page, file);
  await expect(page.getByText(/1 kelime · 1 pasaj notu/)).toBeVisible();
  await page.getByRole("button", { name: "Vazgeç" }).click();
  expect(
    await page.evaluate(() => localStorage.getItem("emsile:notebook:1")),
  ).toBeNull();
  await upload(page, file);
  await page.getByRole("button", { name: "Yedeği geri yükle" }).click();
  await expect(page.getByText("Yedeğin geri yüklendi.")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "sepia");
  expect(await page.evaluate(() => localStorage.getItem("private"))).toBe(
    "unrelated",
  );
  expect(await page.evaluate(() => Object.values(localStorage))).not.toContain(
    "current",
  );
  expect((await download(page)).data).toEqual(file.data);
});

test("Bozuk, yabancı ve uyumsuz yedekler hiçbir kaydı değiştirmez", async ({
  page,
}) => {
  const file = await download(page);
  const before = await page.evaluate(() => ({ ...localStorage }));
  const data = file.data;
  const badRound = {
    mode: "secim",
    title: "Tur",
    order: [0],
    cursor: 0,
    answers: [0],
    placed: {},
    errors: 0,
    returnTo: "",
    category: "mazi",
    voice: "malum",
    matchType: "meaning",
    questions: [
      {
        formId: "constructor",
        prompt: "?",
        arabic: true,
        answer: "a",
        options: ["a", "b"],
      },
    ],
  };
  for (const invalid of [
    {},
    { ...file, version: 99 },
    { ...file, data: { ...data, private: "x" } },
    {
      ...file,
      data: { ...data, progress: { ...data.progress, round: badRound } },
    },
    { ...file, data: { ...data, notebook: { words: [], notes: { "1": {} } } } },
    {
      ...file,
      data: {
        ...data,
        wordReview: {
          "p3_t6:root": { mode: "root", level: 1, due: "2027-02-30" },
        },
      },
    },
  ]) {
    await upload(page, invalid);
    await expect(page.locator("main").getByRole("alert")).toContainText(
      "Kayıtların değişmedi",
    );
    await expect(
      page.getByRole("button", { name: "Yedeği geri yükle" }),
    ).toHaveCount(0);
  }
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual(before);
});

test("Yazma hatasında önceki kayıtlar ve geçici turlar geri gelir", async ({
  page,
}) => {
  const file = await download(page);
  file.data.theme = "dark";
  await upload(page, file);
  await page.evaluate(() => {
    localStorage.setItem("emsile:memory:1", "yarım tur");
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "emsile:theme") throw new DOMException("QuotaExceededError");
      return set.call(this, key, value);
    };
  });
  const before = await page.evaluate(() => ({ ...localStorage }));
  await page.getByRole("button", { name: "Yedeği geri yükle" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "Kayıtların değişmedi",
  );
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual(before);
});
