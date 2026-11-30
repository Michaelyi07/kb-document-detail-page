import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export default defineConfig({
  testDir: '.',
  timeout: 60000,
  use: {
    baseURL: 'http://localhost:4173',
    browserName: 'chromium',
    viewport: { width: 1180, height: 900 },
  },
  webServer: {
    command: `${JSON.stringify(resolve(ROOT, 'node_modules/.bin/vite'))} preview --port 4173 --strictPort`,
    cwd: ROOT,
    port: 4173,
    reuseExistingServer: true,
    timeout: 30000,
  },
});
