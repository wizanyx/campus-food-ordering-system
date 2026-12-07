import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;
// Point at an already-running deployment (e.g. the Docker stack on http://localhost)
const externalBaseUrl = process.env.E2E_BASE_URL;

/**
 * End-to-end tests run against the real stack: Vite dev server + FastAPI + PostgreSQL.
 * The database must be migrated and seeded first (`make db-upgrade db-seed`).
 * Locally, already-running servers (e.g. from `make run`) are reused. Set E2E_BASE_URL to
 * test another deployment instead, e.g. `E2E_BASE_URL=http://localhost npx playwright test`.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: 1,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : [["list"]],

  use: {
    baseURL: externalBaseUrl ?? "http://localhost:5173",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },

  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],

  webServer: externalBaseUrl
    ? undefined
    : [
        {
          command: "poetry run uvicorn app.main:app --port 8000",
          cwd: "../backend",
          url: "http://localhost:8000/api/v1/health",
          reuseExistingServer: !isCI,
          timeout: 60_000,
        },
        {
          command: "npm run dev",
          url: "http://localhost:5173",
          reuseExistingServer: !isCI,
        },
      ],
});
