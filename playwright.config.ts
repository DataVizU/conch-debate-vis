import { defineConfig } from '@playwright/test'

const override = process.env.PLAYWRIGHT_BASE_URL
const baseURL = override || 'http://127.0.0.1:8798'

export default defineConfig({
  testDir: './tests',
  workers: 2,
  timeout: 60_000,
  use: {
    baseURL,
    browserName: 'chromium',
    viewport: { width: 2280, height: 1400 },
    trace: 'retain-on-failure',
  },
  webServer: override ? undefined : {
    command: 'npm run build && wrangler dev --local --ip 127.0.0.1 --port 8798',
    url: baseURL,
    timeout: 120_000,
  },
})
