import { expect, test } from "@playwright/test";

test("Odak modunda sayfa değiştirme ve çıkış", async ({ page }, info) => {
  await page.goto("./#ibare/3");
  const passage = page.locator(".passage");
  const select = page.getByLabel("Pasaj", { exact: true });
  await page.getByRole("button", { name: "Odak", exact: true }).click();
  await expect(page.locator("header")).toBeHidden();
  await expect(passage).toBeVisible();
  if (info.project.name === "phone") {
    await passage.evaluate((element) => {
      const point = (x: number) =>
        new Touch({ target: element, identifier: 1, clientX: x, clientY: 110 });
      element.dispatchEvent(
        new TouchEvent("touchstart", { touches: [point(255)] }),
      );
      element.dispatchEvent(
        new TouchEvent("touchend", { changedTouches: [point(100)] }),
      );
    });
  } else {
    await page.keyboard.press("PageDown");
  }
  await expect(page).toHaveURL(/#ibare\/4$/);
  await expect(
    page.locator("article strong").filter({ hasText: /4\. pasaj$/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Çık", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(select).toHaveValue("4");
  await expect(page.locator("header")).toBeVisible();
  await passage.locator("button").first().focus();
  await page.keyboard.press("PageUp");
  await expect(page).toHaveURL(/#ibare\/3$/);
  await expect(select).toHaveValue("3");
  await expect(passage).toBeVisible();
  await page.getByRole("button", { name: "Okudum", exact: true }).click();
  await expect(
    page.getByRole("progressbar", { name: "Okunan pasajlar" }),
  ).toHaveAttribute("value", "1");
});

test("Dinleme Arapça sesi seçer, durur ve ses yoksa yol gösterir", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () =>
          document.documentElement.dataset.noArabic
            ? []
            : [{ lang: "tr-TR" }, { lang: "ar-SA", localService: true }],
        speak: (item: { lang: string; text: string }) => {
          document.documentElement.dataset.language = item.lang;
          document.documentElement.dataset.spoken = item.text;
        },
        cancel: () => {
          delete document.documentElement.dataset.spoken;
        },
      },
    });
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      value: function (this: { text: string }, text: string) {
        this.text = text;
      },
    });
  });
  await page.goto("./#ibare/1");
  const html = page.locator("html");
  const listen = page.getByRole("button", { name: "Dinle", exact: true });
  await listen.click();
  await expect(html).toHaveAttribute("data-language", "ar-SA");
  await expect(html).toHaveAttribute("data-spoken", /بِسْمِ/);
  await page.getByRole("button", { name: "Durdur", exact: true }).click();
  await expect(html).not.toHaveAttribute("data-spoken", /.+/);
  await html.evaluate((el) => {
    el.setAttribute("data-no-arabic", "yes");
  });
  await listen.click();
  await expect(page.getByText(/Arapça ses yükle/)).toBeVisible();
});
