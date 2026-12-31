import { defineConfig } from '@playwright/test'
const size = (width: number, height: number) => ({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 })
/** Another port lets a second build be tested while the first is still being tested. */
const HOME = process.env.KISLAP_HOME ?? 'http://127.0.0.1:4173'
export default defineConfig({
  testDir: 'tests', fullyParallel: true, workers: process.env.WORKERS ? Number(process.env.WORKERS) : 4, retries: 0, timeout: 90_000, reporter: [['list']],
  use: { baseURL: HOME + '/', trace: 'off', serviceWorkers: 'block', launchOptions: { args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] } },
  webServer: { command: 'npm run preview', url: HOME + '/', reuseExistingServer: true },
  projects: [
    { name: 'a54', use: size(780, 360) },
    { name: 'small', use: size(640, 320), testMatch: /play|wild|truth/ },
    { name: 'tab', use: size(1280, 800), testMatch: /play|wild|truth/ },
    { name: 'up', use: size(390, 700), testMatch: /play|wild|truth/ },
  ],
})
