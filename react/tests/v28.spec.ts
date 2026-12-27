import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { StudyText } from "../app/study-text";
import { passages } from "../app/data";

test("Tahlillerde Arapça parçalar ve harekeler Türkçe noktalama işaretlerinden ayrılır", () => {
  let count = 0,
    mixed = 0;
  const bad: string[] = [];
  for (const { file } of passages) {
    const { tokens } = JSON.parse(
      readFileSync(
        resolve(__dirname, "../../assets/data/ibare/bina", file),
        "utf8",
      ),
    );
    for (const { id, analysis } of tokens) {
      count++;
      const values: string[] = [
        analysis.kind,
        ...Object.values(analysis.fields ?? {}),
        ...(analysis.details ?? []).flatMap(
          (d: { label: string; value: string }) => [d.label, d.value],
        ),
      ];
      for (const value of values) {
        if (!/\p{Script=Arabic}/u.test(value)) continue;
        if (/\p{Script=Latin}/u.test(value)) mixed++;
        const runs = StudyText({ children: value });
        const rebuilt = runs
          .map((run) => {
            if (typeof run === "string") {
              if (/[\p{Script=Arabic}\p{Mark}]/u.test(run)) bad.push(id);
              return run;
            }
            if (
              run.type !== "bdi" ||
              run.props.dir !== "rtl" ||
              run.props.lang !== "ar" ||
              /\p{Script=Latin}/u.test(run.props.children)
            )
              bad.push(id);
            return run.props.children;
          })
          .join("");
        if (rebuilt !== value) bad.push(id);
      }
    }
  }
  expect(count).toBe(1949);
  expect(mixed).toBeGreaterThan(850);
  expect(bad).toEqual([]);
  const runs = StudyText({
    children: "بِ harf-i cerdir. أَنْ يَكُونَ birlikte okunur.",
  });
  expect(
    runs.map((r) => (typeof r === "string" ? r : r.props.children)),
  ).toEqual(["", "بِ", " harf-i cerdir. ", "أَنْ يَكُونَ", " birlikte okunur."]);
});

test("Besmele kartında isim ve harf ayrı incelenir, Türkçe metin soldan sağa okunur", async ({
  page,
}, info) => {
  await page.goto("./#ibare/1/p1_t1");
  const panel = page.locator(".analysis:visible");
  const parts = panel.getByRole("group", { name: "Parça seç" });
  const first = parts.getByRole("button", { name: /Harf-i cer/ });
  const noun = parts.getByRole("button", { name: /İsim/ });
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect(first.locator("bdi")).toHaveText("بِ");
  await expect(noun.locator("bdi")).toHaveText("سْمِ");
  await expect(
    panel.getByRole("region", { name: "Kelimenin parçaları" }),
  ).toContainText("mecrûr");
  await noun.click();
  await expect(noun).toHaveAttribute("aria-pressed", "true");
  await expect(
    panel.getByRole("region", { name: "Kelimenin parçaları" }),
  ).toContainText("tenvin almaz");
  if (info.project.name === "phone") {
    const start = await panel.boundingBox();
    await panel.getByLabel("Paneli büyüt").click();
    expect((await panel.boundingBox())!.height).toBeGreaterThan(start!.height);
  }
  await page.evaluate(() => document.fonts.ready);
  const row = panel.locator("dd").filter({ hasText: "harf-i cerdir." });
  await expect(row).toHaveCSS("direction", "ltr");
  await expect(row.locator("bdi")).toHaveCSS("direction", "rtl");
  await expect(row.locator("bdi")).toHaveCSS("unicode-bidi", "isolate");
  await expect(row).toHaveText("بِ harf-i cerdir.");
  const metrics = await row.evaluate((dd) => {
    const ar = dd.querySelector("bdi")!;
    const range = document.createRange();
    range.selectNodeContents(dd.lastChild!);
    return {
      gap:
        range.getBoundingClientRect().left - ar.getBoundingClientRect().right,
      font: parseFloat(getComputedStyle(ar).fontSize),
    };
  });
  expect(metrics.gap).toBeGreaterThanOrEqual(-1);
  expect(metrics.font).toBeGreaterThanOrEqual(21);
  await expect(panel.locator("dl")).not.toContainText("اِسْمٌ");
  await expect(panel.locator("dl")).toContainText("اِسْمِ");
  await expect(panel.locator("dl")).toContainText("اللّٰهِ");
  await panel.getByLabel("Sonraki kelime").click();
  await expect(parts).toHaveCount(0);
  await panel.getByLabel("Önceki kelime").click();
  await expect(first).toHaveAttribute("aria-pressed", "true");
  if (info.project.name === "phone") {
    await panel.getByLabel("Paneli küçült").click();
    await expect(page.locator(".passage button").first()).toBeInViewport({
      ratio: 0.9,
    });
  }
});

test("Bağlaç, muzaf ve zamir ile geniş yazı boyutu ve terkip görünümü", async ({
  page,
}) => {
  await page.goto("./#ibare/3");
  const panel = page.locator(".analysis:visible");
  for (let i = 0; i < 3; i++) await page.getByLabel("Yazıyı büyüt").click();
  await page.getByRole("button", { name: "Tercüme", exact: true }).click();
  await expect(page.locator(".translation bdi").first()).toHaveAttribute(
    "dir",
    "rtl",
  );
  await page.locator(".passage button").nth(7).click();
  const parts = panel.getByRole("group", { name: "Parça seç" });
  await expect(parts.locator("button")).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  const wrapped = await parts.locator("bdi").evaluateAll((items) =>
    items
      .filter((item) => {
        const range = document.createRange();
        range.selectNodeContents(item);
        return range.getClientRects().length !== 1;
      })
      .map((item) => item.textContent),
  );
  expect(wrapped).toEqual([]);
  await parts.getByRole("button", { name: /Bitişik zamir/ }).click();
  await expect(
    panel.getByRole("region", { name: "Kelimenin parçaları" }),
  ).toContainText("Muzafun ileyh");
  expect(
    await panel.evaluate((el) =>
      [el, ...el.querySelectorAll("dd,dt,section,button")]
        .filter((e) => e.scrollWidth > e.clientWidth + 1)
        .map((e) => e.textContent?.slice(0, 30)),
    ),
  ).toEqual([]);
  await panel.getByRole("button", { name: /Terkip ·/ }).click();
  await expect(
    panel.getByRole("region", { name: "Terkip tahlili" }),
  ).toBeVisible();
  await expect(parts).toHaveCount(0);
  await panel.getByRole("button", { name: "Kelime", exact: true }).click();
  await expect(parts).toBeVisible();
});
