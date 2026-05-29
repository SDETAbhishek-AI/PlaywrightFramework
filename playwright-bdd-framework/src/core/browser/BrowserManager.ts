import path from 'node:path';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import type {
  APIRequestContext,
  Browser,
  BrowserContext,
  BrowserContextOptions,
  Page,
} from 'playwright';
import { ConfigManager } from '@src/config/ConfigManager';
import { EnvironmentManager } from '@src/config/EnvironmentManager';
import { ArtifactPaths, ReportPaths } from '@src/core/reporting/ArtifactPaths';
import { ExecutionLogger } from '@src/core/reporting/ExecutionLogger';
import { log } from '@src/utils/logger';
import { BrowserFactory } from './BrowserFactory';
import { SessionDiagnostics } from './SessionDiagnostics';

type Session = {
  browser: Browser;
  context: BrowserContext;
  page: Page;
  request: APIRequestContext;
  diagnostics: SessionDiagnostics;
};

/**
 * Manages browser lifecycle for a Cucumber scenario.
 *
 * Note: Context option construction is isolated in {@link buildContextOptions}
 * to enable a future ContextFactory extraction without changing call sites.
 */
export class BrowserManager {
  private session?: Session;

  async start(scenarioName: string): Promise<void> {
    if (this.session) return;

    const cfg = ConfigManager.get();
    const browser = await BrowserFactory.launch();
    const browserVersion = browser.version();

    await mkdir(ArtifactPaths.videos, { recursive: true });
    await mkdir(ArtifactPaths.screenshots, { recursive: true });
    await mkdir(ArtifactPaths.traces, { recursive: true });
    await mkdir(ArtifactPaths.diagnostics, { recursive: true });
    await mkdir(ReportPaths.metadata, { recursive: true });

    const contextOptions = this.buildContextOptions(cfg);
    const context = await browser.newContext(contextOptions);

    const page = await context.newPage();
    page.setDefaultTimeout(cfg.actionTimeoutMs);
    page.setDefaultNavigationTimeout(cfg.navigationTimeoutMs);

    const diagnostics = new SessionDiagnostics();
    diagnostics.setBrowserVersion(browserVersion);
    diagnostics.attach(page);

    if (cfg.trace === 'on' || cfg.trace === 'retain-on-failure') {
      await context.tracing.start({
        screenshots: true,
        snapshots: true,
        sources: true,
        title: scenarioName,
      });
    }

    this.session = {
      browser,
      context,
      page,
      request: context.request,
      diagnostics,
    };

    await this.writeSessionMetadata(scenarioName, browserVersion);

    log.info(
      `[BrowserManager] Session started | browser=${cfg.browserName} v${browserVersion} | env=${EnvironmentManager.environment}`,
    );
    await ExecutionLogger.info('Browser session started', {
      scenario: scenarioName,
      browser: cfg.browserName,
      browserVersion,
      environment: EnvironmentManager.environment,
    });
  }

  get page(): Page {
    if (!this.session) throw new Error('Browser session not started. Did hooks run?');
    return this.session.page;
  }

  get request(): APIRequestContext {
    if (!this.session) throw new Error('Browser session not started. Did hooks run?');
    return this.session.request;
  }

  async stop(params: { scenarioName: string; failed: boolean }): Promise<void> {
    if (!this.session) return;

    const { scenarioName, failed } = params;
    const cfg = ConfigManager.get();
    const { context, browser, page, diagnostics } = this.session;
    const safeName = scenarioName.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 120);

    await diagnostics.flush(scenarioName);

    const shouldScreenshot =
      cfg.screenshot === 'on' || (cfg.screenshot === 'only-on-failure' && failed);

    if (shouldScreenshot) {
      const screenshotPath = path.join(ArtifactPaths.screenshots, `${safeName}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      log.warn(`[BrowserManager] Screenshot saved: ${screenshotPath}`);
      await ExecutionLogger.warn('Scenario screenshot saved', { path: screenshotPath });
    }

    const tracingStarted = cfg.trace === 'on' || cfg.trace === 'retain-on-failure';
    if (tracingStarted) {
      const saveTrace = cfg.trace === 'on' || (cfg.trace === 'retain-on-failure' && failed);
      if (saveTrace) {
        const tracePath = path.join(ArtifactPaths.traces, `${safeName}.zip`);
        await context.tracing.stop({ path: tracePath });
        log.warn(`[BrowserManager] Trace saved: ${tracePath}`);
        await ExecutionLogger.warn('Trace saved', { path: tracePath });
      } else {
        await context.tracing.stop();
      }
    }

    await context.close();
    await browser.close();
    this.session = undefined;

    await ExecutionLogger.info('Browser session stopped', { scenario: scenarioName, failed });
  }

  /**
   * Builds Playwright context options.
   * Reserved for future extraction into ContextFactory.
   */
  private buildContextOptions(cfg: ReturnType<typeof ConfigManager.get>): BrowserContextOptions {
    const options: BrowserContextOptions = {
      baseURL: cfg.baseUrl,
    };

    if (cfg.video === 'on' || cfg.video === 'retain-on-failure') {
      options.recordVideo = { dir: ArtifactPaths.videos };
    }

    if (cfg.storageStatePath && existsSync(cfg.storageStatePath)) {
      options.storageState = cfg.storageStatePath;
      log.info(`[BrowserManager] Using storage state: ${cfg.storageStatePath}`);
    } else if (cfg.storageStatePath) {
      log.warn(
        `[BrowserManager] STORAGE_STATE_PATH not found: ${cfg.storageStatePath}. Starting without auth state.`,
      );
    }

    return options;
  }

  private async writeSessionMetadata(
    scenarioName: string,
    browserVersion: string,
  ): Promise<void> {
    const cfg = ConfigManager.get();
    const safeName = scenarioName.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 120);
    const metadata = {
      scenario: scenarioName,
      environment: EnvironmentManager.environment,
      envFile: EnvironmentManager.envFile,
      baseUrl: cfg.baseUrl,
      browser: cfg.browserName,
      browserChannel: cfg.browserChannel,
      browserVersion,
      headless: cfg.headless,
      isCI: EnvironmentManager.isCI,
      startedAt: new Date().toISOString(),
    };

    const filePath = path.join(ReportPaths.metadata, `${safeName}.json`);
    await writeFile(filePath, JSON.stringify(metadata, null, 2), 'utf8');
  }
}
