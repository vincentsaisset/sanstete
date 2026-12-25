import { defineConfig, devices } from '@playwright/test'

// Teste le site généré : lancer `npm run generate` avant.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 4,
  // Le défilement est lissé image par image : plus long sans carte graphique
  expect: { timeout: 15_000 },
  timeout: 60_000,
  use: { baseURL: 'http://localhost:4181' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: { command: 'npx serve .output/public -l 4181', port: 4181, reuseExistingServer: true },
})
