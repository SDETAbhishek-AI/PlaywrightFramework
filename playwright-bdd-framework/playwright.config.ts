import { defineConfig } from 'playwright';

// Playwright test runner is not used directly (we run Cucumber),
// but this config is handy for local debugging tooling.
export default defineConfig({
  reporter: [['html', { open: 'never' }]],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
});

