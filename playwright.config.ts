import { defineConfig } from '@playwright/test'
import { ACCOUNTS } from './e2e/addresses.ts'

const screen = (name: string, width: number, height: number) => ({
  name,
  use: { viewport: { width, height } },
})

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    channel: 'msedge',
    trace: 'retain-on-failure',
  },
  projects: [
    screen('desktop', 1280, 900),
    screen('tablet', 820, 1180),
    screen('mobile', 390, 844),
  ],
  webServer: process.env.E2E_SITE
    ? undefined
    : {
        command: 'node scripts/e2e-server.mjs',
        // The last address to come up.
        url: ACCOUNTS,
        timeout: 120_000,
      },
})
