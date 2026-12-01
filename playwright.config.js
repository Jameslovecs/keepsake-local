import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.js",
  timeout: 120000,
  use: {
    baseURL: process.env.TEST_URL || "http://127.0.0.1:47831",
    headless: true,
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "npm start",
        url: "http://127.0.0.1:47831",
        reuseExistingServer: false,
      },
  reporter: "list",
});
