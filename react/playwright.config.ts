import { defineConfig } from "@playwright/test";

export default defineConfig({
  workers: 1,
  testDir: "./tests",
  use: {
    // Only the offline suite needs to install a complete local copy of the book.
    serviceWorkers: "block",
    baseURL: "http://127.0.0.1:4174/Emsile/",
    channel: process.env.CI ? undefined : "chrome",
    locale: "tr-TR",
  },
  webServer: {
    command: "node scripts/serve.mjs",
    env: { EMSILE_PORT: "4174" },
    url: "http://127.0.0.1:4174/Emsile/",
    reuseExistingServer: false,
  },
  projects: [
    {
      name: "phone",
      testIgnore: "**/verbs.spec.ts",
      use: {
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
      },
    },
    { name: "desktop", use: { viewport: { width: 1440, height: 960 } } },
  ],
});
