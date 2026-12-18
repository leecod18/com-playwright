const { existsSync, mkdirSync } = require('node:fs');
const { spawnSync } = require('node:child_process');

if (existsSync('.env')) process.loadEnvFile('.env');
const url = process.env.BASE_URL;
if (!URL.canParse(url) || !['http:', 'https:'].includes(new URL(url).protocol)) {
  console.error('Hãy đặt BASE_URL trong .env thành URL HTTP hoặc HTTPS của ứng dụng.');
  process.exit(1);
}

mkdirSync('playwright/.auth', { recursive: true });
const result = spawnSync(process.execPath, [
  require.resolve('@playwright/test/cli'), 'codegen', '--browser=chromium',
  '--save-storage=playwright/.auth/user.json', url,
], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
