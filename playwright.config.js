// Общий конфиг Playwright. Chromium берётся из @sparticuz/chromium
// (в песочнице нет системных библиотек для обычной сборки).
const path = require('path');

const chromiumPath = (() => {
  try { return require('@sparticuz/chromium').default || require('@sparticuz/chromium'); }
  catch (e) { return null; }
})();

module.exports = {
  testDir: './tests',
  timeout: 60000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:8123',
    viewport: { width: 1024, height: 768 },
    headless: true,
    trace: 'off',
    launchOptions: {
      executablePath: process.env.CHROME_PATH || '/tmp/chromium',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-gpu',
        '--disable-dev-shm-usage',
      ],
      env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
    },
  },
  webServer: {
    command: 'python3 server/serve.py 8123',
    url: 'http://127.0.0.1:8123/index.html',
    reuseExistingServer: true,
    timeout: 20000,
  },
};
