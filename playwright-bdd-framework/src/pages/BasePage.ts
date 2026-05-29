import path from 'node:path';
import type { Page, Locator } from 'playwright';
import { ActionFacade } from '@src/facades/ActionFacade';
import { ConfigManager } from '@src/config/ConfigManager';
import { ArtifactPaths } from '@src/core/reporting/ArtifactPaths';
import { ExecutionLogger } from '@src/core/reporting/ExecutionLogger';
import { log } from '@src/utils/logger';

export abstract class BasePage {
  protected readonly actions: ActionFacade;
  protected readonly pageName: string;

  protected constructor(
    protected readonly page: Page,
    pageName?: string,
  ) {
    this.pageName = pageName ?? this.constructor.name;
    this.actions = new ActionFacade(page);
  }

  protected $(selector: string): Locator {
    return this.page.locator(selector);
  }

  protected logPage(action: string, detail?: string): void {
    const message = detail
      ? `[${this.pageName}] ${action} | ${detail}`
      : `[${this.pageName}] ${action}`;
    log.debug(message);
    void ExecutionLogger.info(message);
  }

  async navigateTo(url: string): Promise<void> {
    const { navigationTimeoutMs } = ConfigManager.get();
    this.logPage('navigateTo', url);
    await this.page.goto(url, { timeout: navigationTimeoutMs });
    await this.waitForPageLoad();
  }

  async verifyUrl(url: string | RegExp): Promise<void> {
    this.logPage('verifyUrl', String(url));
    await this.actions.safeWaitForUrl(url);
  }

  async waitForPageLoad(): Promise<void> {
    const { navigationTimeoutMs } = ConfigManager.get();
    this.logPage('waitForPageLoad');
    await this.page.waitForLoadState('domcontentloaded', {
      timeout: navigationTimeoutMs,
    });
  }

  async capturePageScreenshot(name: string): Promise<string> {
    const safeName = name.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 80);
    const filePath = path.join(ArtifactPaths.screenshots, `${this.pageName}-${safeName}.png`);
    this.logPage('capturePageScreenshot', filePath);
    await this.page.screenshot({ path: filePath, fullPage: true });
    return filePath;
  }
}
