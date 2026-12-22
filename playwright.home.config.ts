import { defineConfig } from "@playwright/test";
import path from "node:path";

// Deliberately separate from commerce tests and every deployed environment.
const origin = "http://127.0.0.1:53124";
export default defineConfig({
  testDir: "tests/home-e2e",
  workers: 1,
  timeout: 45000,
  use: {
    baseURL: origin,
    headless: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  reporter: [["list"]],
  webServer: {
    command:
      "cp -r .next/static .next/standalone/.next/ && cp -r public .next/standalone/ && node .next/standalone/server.js",
    url: origin,
    reuseExistingServer: false,
    env: {
      HOSTNAME: "127.0.0.1",
      PORT: "53124",
      DATABASE_URL:
        "postgresql://synthetic:synthetic@127.0.0.1:9/frontend_test",
      SITE_URL: origin,
      PUBLICATION_FILE: path.resolve("tests/fixtures/home-publication.json"),
      UPLOAD_DIR: path.resolve("var/synthetic-uploads"),
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
