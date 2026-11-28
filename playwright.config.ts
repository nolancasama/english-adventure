import { existsSync, statSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const worktree = existsSync(".git") && statSync(".git").isFile();
const port = Number(process.env.PREVIEW_PORT ?? (worktree ? 4273 : 4173));
const baseURL = process.env.BASE_URL || `http://127.0.0.1:${port}`;

export default defineConfig({
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  retries: process.env.CI ? 2 : 0,
  workers: Number(process.env.PW_WORKERS ?? 1),
  globalSetup: "./tests/support/global-setup.ts",
  reporter: process.env.CI ? [["line"], ["html", { open: "never" }]] : "line",
  use: {
    ...devices["Desktop Chrome"],
    viewport: { width: 320, height: 640 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    channel: "chromium",
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    launchOptions: {
      args: process.env.CB_SWIFTSHADER === "1"
        ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : []
    }
  },
  webServer: process.env.BASE_URL ? undefined : {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000
  },
  projects: [
    {
      name: "mobile-320",
      testDir: "./tests/e2e",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 320, height: 640 },
        deviceScaleFactor: 1,
        isMobile: true,
        hasTouch: true
      }
    },
    {
      name: "visual",
      testDir: "./tests/visual",
      use: { trace: "off", screenshot: "off", video: "off" }
    },
    { name: "perf", testDir: "./tests/perf" },
    { name: "soak", testDir: "./tests/soak" }
  ]
});
