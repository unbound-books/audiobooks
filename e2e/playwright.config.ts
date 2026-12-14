import { defineConfig, devices } from "@playwright/test";

// their own ports, so that the tests run next to the dev servers
const CATALOG = "http://127.0.0.1:8100";
const BACKEND = "http://127.0.0.1:8101";
const FRONTEND = "http://localhost:5174";

export default defineConfig({
  testDir: "tests",
  // well over the time the fake takes to send a file
  expect: { timeout: 15_000 },
  use: { ...devices["Desktop Chrome"], baseURL: FRONTEND, trace: "retain-on-failure" },
  webServer: [
    {
      command: "node fake-unbound-books.mjs",
      url: `${CATALOG}/health`,
    },
    {
      // every run starts with nothing downloaded
      command:
        "rm -rf e2e/.data && uv run uvicorn unbound_audiobooks.main:app --port 8101 --timeout-graceful-shutdown 1",
      cwd: "..",
      env: { DATA_DIR: "e2e/.data", UNBOUND_BOOKS_URL: CATALOG },
      url: `${BACKEND}/api/`,
    },
    {
      // the lock would otherwise stop this while a dev server is up
      command: "npx vite --port 5174 --strictPort --bypass-lock",
      cwd: "../frontend",
      env: { BACKEND_URL: BACKEND },
      url: FRONTEND,
    },
  ],
});
