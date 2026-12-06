import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";
const server = process.env.BISIKLET_AGI_E2E_PREVIEW === "1" ? "preview" : "dev";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm run ${server} -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock`,
    url: baseURL,
    env: { BISIKLET_AGI_E2E_SERVER: "1" },
    reuseExistingServer: !process.env.CI,
  },
});
