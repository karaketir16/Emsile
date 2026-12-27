import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { wordLinks, sourcePage } from "../app/ibare";
import { babLessons, passages } from "../app/data";

test("İsimler ve aynı köklü mezîd fiiller mücerredin tablosuna yönelmez", () => {
  type Token = Parameters<typeof wordLinks>[0] & { id: string };
  const words: Token[] = passages.flatMap(
    ({ file }) =>
      JSON.parse(
        readFileSync(
          resolve(__dirname, "../../assets/data/ibare/bina", file),
          "utf8",
        ),
      ).tokens,
  );
  expect(words.length).toBe(1949);
  const examples = words.flatMap((word, i) =>
    word.arabic === "مَوْزُونُهُ" ? [words[i + 1]] : [],
  );
  expect(examples).toHaveLength(35);
  examples.forEach((word, i) => {
    expect(wordLinks(word)?.bab, word.id).toBe("bablar/" + babLessons[i].id);
  });
  const labels = words.filter((w) => w.arabic === "وَعَلَامَتُهُ");
  expect(labels).toHaveLength(35);
  for (const label of labels) expect(wordLinks(label)).toBeUndefined();
  const cases: Record<number, string[]> = {
    7: ["p16_t7", "p16_t8", "p17_t10", "p56_t27", "p56_t35"],
    8: ["p18_t7", "p18_t8"],
    10: ["p23_t7", "p23_t8", "p23_t27"],
    11: ["p24_t7", "p24_t8", "p24_t31"],
    13: ["p26_t33"],
    14: ["p27_t7", "p27_t8", "p27_t35"],
    15: ["p29_t7", "p29_t8", "p29_t32", "p29_t44"],
  };
  for (const [n, ids] of Object.entries(cases))
    for (const id of ids) {
      const links = wordLinks(words.find((w) => w.id === id)!);
      expect(links?.bab, id).toBe("bablar/bab" + n);
      expect(links?.table, id).toBeUndefined();
    }
  expect(sourcePage(51)).toBe(13);
  expect(sourcePage(60)).toBe(17);
});

test("Kelime, terkip ve cümle vurguları aynı seçimi izler", async ({
  page,
}) => {
  await page.goto("./#ibare/14/p14_t14");
  const panel = page.locator(".analysis:visible");
  await panel.getByRole("button", { name: /Terkip ·/ }).click();
  const group = panel.getByRole("region", { name: "Terkip tahlili" });
  await expect(group).toContainText("ikinci mef‘ûl");
  const selected = page.locator(".passage [data-group]");
  await expect(selected).toHaveCount(2);
  await group.getByText("Genişlet").click();
  await expect(selected).toHaveCount(4);
  await expect(group).toContainText("Zeyd Amr’ı faziletli zannetti.");
  await group.getByText("Daralt").click();
  await expect(selected).toHaveCount(2);
  await page.getByLabel("Önceki kelime", { exact: true }).click();
  await expect(group.locator("[data-current]")).toContainText("عَمْراً");
  await panel.getByRole("button", { name: "Kelime", exact: true }).click();
  await expect(selected).toHaveCount(0);
  await expect(panel.getByText("Deftere ekle")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("Kaynak PDF ve doğru bab ile çekim bağlantıları", async ({
  page,
  request,
}) => {
  await page.goto("./#ibare/16/p16_t7");
  const panel = page.locator(".analysis:visible");
  await expect(panel.getByText("7. babı incele")).toHaveAttribute(
    "href",
    "#bablar/bab7",
  );
  await expect(panel.getByText("Çekimleri gör")).toHaveCount(0);
  await page.goto("./#ibare/3/p3_t6");
  await expect(panel.getByText("Çekimleri gör")).toHaveAttribute(
    "href",
    "#cekimler/mazi/malum/0",
  );
  await page.goto("./#ibare/51");
  await expect(page.locator('a[href$="bina.pdf#page=13"]')).toBeVisible();
  const pdf = await request.get("passages/bina.pdf");
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("Eski 43. pasaj kaydı, kelime notu ve tekrar tarihi korunur", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator("main")).toHaveAttribute("data-ready", "true");
  await page.evaluate(() => {
    const word = {
      passage: 43,
      id: "p43_t1",
      arabic: "النَّوْعُ",
      gloss: "Nev‘",
      status: "Zorlanıyorum",
      note: "Not 43",
    };
    localStorage.setItem(
      "emsile:notebook:1",
      JSON.stringify({ words: [word], notes: {} }),
    );
    localStorage.setItem(
      "emsile:word-review:1",
      JSON.stringify({
        "p43_t1:gloss": { mode: "gloss", due: "2020-01-01", level: 1 },
      }),
    );
    localStorage.setItem(
      "emsile:progress:1",
      JSON.stringify({ last: "ibare/43/p43_t1", saved: ["ibare/43/p43_t1"] }),
    );
  });
  await page.reload();
  await expect(page.getByText("Devam et")).toHaveAttribute(
    "href",
    "#ibare/42/p42_t14",
  );
  await page.goto("./#ibare/43/p43_t1");
  await expect(page).toHaveURL(/#ibare\/42\/p42_t14$/);
  await expect(
    page.locator(".analysis:visible").getByLabel("Öğrenme durumu"),
  ).toHaveValue("Zorlanıyorum");
  await page.goto("./#defter");
  await expect(page.getByText("Not 43", { exact: true }).first()).toBeVisible();
  await expect(page.locator('a[href="#ibare/42/p42_t14"]')).toBeVisible();
  await page.goto("./#metin/tekrar");
  await page.getByText("Tekrara başla").click();
  await expect(page.locator("main")).toContainText("42. pasaj");
});
