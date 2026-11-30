import { defineConfig } from '@playwright/test'

const externalUrl = process.env.EXPLANATION_TEST_URL
const baseURL = externalUrl || 'http://127.0.0.1:8813'

export default defineConfig({
  testDir: './tests',
  workers: 1,
  use: { baseURL, browserName: 'chromium', permissions: ['screen-wake-lock'] },
  webServer: externalUrl ? undefined : {
    command: 'npm run build && wrangler dev --local --ip 127.0.0.1 --port 8813',
    url: baseURL,
    timeout: 120_000,
  },
})
