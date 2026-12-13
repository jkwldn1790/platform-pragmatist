import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4333";

export default defineConfig({
  testDir: "./tests",
  forbidOnly: !!process.env.CI,
  workers: 2,
  reporter: "list",
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4333 --ignore-lock",
    url: baseURL,
    reuseExistingServer: false,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 960 } } },
    {
      name: "mobile",
      testIgnore: /links\.spec/,
      use: {
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
