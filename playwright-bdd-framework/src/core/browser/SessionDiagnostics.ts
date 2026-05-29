import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import type { Page, Response } from 'playwright';
import { ArtifactPaths } from '@src/core/reporting/ArtifactPaths';
import { EnvironmentManager } from '@src/config/EnvironmentManager';
import { ConfigManager } from '@src/config/ConfigManager';
import { log } from '@src/utils/logger';

export type FailedRequest = {
  url: string;
  method: string;
  status: number;
};

export type SessionDiagnosticReport = {
  scenario: string;
  environment: string;
  baseUrl: string;
  browser: string;
  browserVersion?: string;
  consoleErrors: string[];
  pageErrors: string[];
  failedRequests: FailedRequest[];
  capturedAt: string;
};

/**
 * Collects browser/page/network diagnostics for a scenario session.
 * Context creation will move to ContextFactory in a future iteration.
 */
export class SessionDiagnostics {
  private readonly consoleErrors: string[] = [];
  private readonly pageErrors: string[] = [];
  private readonly failedRequests: FailedRequest[] = [];
  private browserVersion?: string;

  attach(page: Page): void {
    page.on('console', (message) => {
      if (message.type() === 'error') {
        this.consoleErrors.push(message.text());
      }
    });

    page.on('pageerror', (error) => {
      this.pageErrors.push(error.message);
    });

    page.on('response', (response: Response) => {
      if (response.status() >= 400) {
        this.failedRequests.push({
          url: response.url(),
          method: response.request().method(),
          status: response.status(),
        });
      }
    });
  }

  setBrowserVersion(version: string): void {
    this.browserVersion = version;
  }

  async flush(scenarioName: string): Promise<void> {
    const cfg = ConfigManager.get();
    const safeName = scenarioName.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 120);
    await mkdir(ArtifactPaths.diagnostics, { recursive: true });

    const report: SessionDiagnosticReport = {
      scenario: scenarioName,
      environment: EnvironmentManager.environment,
      baseUrl: cfg.baseUrl,
      browser: cfg.browserName,
      browserVersion: this.browserVersion,
      consoleErrors: [...this.consoleErrors],
      pageErrors: [...this.pageErrors],
      failedRequests: [...this.failedRequests],
      capturedAt: new Date().toISOString(),
    };

    const filePath = path.join(ArtifactPaths.diagnostics, `${safeName}.json`);
    await writeFile(filePath, JSON.stringify(report, null, 2), 'utf8');
    log.info(`[SessionDiagnostics] Report saved: ${filePath}`);
  }
}
