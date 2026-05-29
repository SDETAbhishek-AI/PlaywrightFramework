import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import report from 'multiple-cucumber-html-reporter';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const jsonDir = path.resolve(__dirname, '../reports/cucumber');
const jsonFile = path.resolve(jsonDir, 'cucumber-report.json');
const outDir = path.resolve(__dirname, '../reports/cucumber-html');

if (!existsSync(jsonFile)) {
  console.error(`Missing Cucumber JSON report at: ${jsonFile}`);
  process.exitCode = 2;
} else {
  report.generate({
    jsonDir,
    reportPath: outDir,
    reportName: 'Cucumber BDD Report',
    displayDuration: true,
    durationInMS: true,
    openReportInBrowser: false,
    metadata: {
      browser: {
        name: 'playwright',
        version: 'n/a',
      },
      device: 'local/ci',
      platform: {
        name: process.platform,
        version: process.version,
      },
    },
  });
  console.log(`Generated HTML report at: ${outDir}`);
}

