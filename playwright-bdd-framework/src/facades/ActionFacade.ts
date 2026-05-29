import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import type { Locator, Page } from 'playwright';
import { ArtifactPaths } from '@src/core/reporting/ArtifactPaths';
import { ExecutionLogger } from '@src/core/reporting/ExecutionLogger';
import { ConfigManager } from '@src/config/ConfigManager';
import { log } from '@src/utils/logger';
import { withRetry, type RetryOptions } from '@src/utils/retry';

export type ActionFacadeOptions = RetryOptions & {
  defaultTimeoutMs?: number;
};

export class ActionFacade {
  private readonly retries: number;
  private readonly delayMs: number;
  private readonly defaultTimeoutMs: number;

  constructor(
    private readonly page: Page,
    options: ActionFacadeOptions = {},
  ) {
    this.retries = options.retries ?? 2;
    this.delayMs = options.delayMs ?? 500;
    this.defaultTimeoutMs = options.defaultTimeoutMs ?? ConfigManager.get().actionTimeoutMs;
  }

  async safeClick(locator: Locator, timeoutMs?: number): Promise<void> {
    await this.runAction('safeClick', async () => {
      await this.waitForVisible(locator, timeoutMs);
      await locator.scrollIntoViewIfNeeded(this.timeoutOptions(timeoutMs));
      await locator.click(this.timeoutOptions(timeoutMs));
    });
  }

  async safeFill(locator: Locator, text: string, timeoutMs?: number): Promise<void> {
    await this.runAction('safeFill', async () => {
      await this.waitForVisible(locator, timeoutMs);
      await locator.scrollIntoViewIfNeeded(this.timeoutOptions(timeoutMs));
      await locator.fill(text, this.timeoutOptions(timeoutMs));
    });
  }

  async safeCheck(locator: Locator, timeoutMs?: number): Promise<void> {
    await this.runAction('safeCheck', async () => {
      await this.waitForVisible(locator, timeoutMs);
      await locator.scrollIntoViewIfNeeded(this.timeoutOptions(timeoutMs));
      await locator.check(this.timeoutOptions(timeoutMs));
    });
  }

  async safeUncheck(locator: Locator, timeoutMs?: number): Promise<void> {
    await this.runAction('safeUncheck', async () => {
      await this.waitForVisible(locator, timeoutMs);
      await locator.scrollIntoViewIfNeeded(this.timeoutOptions(timeoutMs));
      await locator.uncheck(this.timeoutOptions(timeoutMs));
    });
  }

  async safeSelect(locator: Locator, value: string, timeoutMs?: number): Promise<void> {
    await this.runAction('safeSelect', async () => {
      await this.waitForVisible(locator, timeoutMs);
      await locator.scrollIntoViewIfNeeded(this.timeoutOptions(timeoutMs));
      await locator.selectOption(value, this.timeoutOptions(timeoutMs));
    });
  }

  async safeHover(locator: Locator, timeoutMs?: number): Promise<void> {
    await this.runAction('safeHover', async () => {
      await this.waitForVisible(locator, timeoutMs);
      await locator.scrollIntoViewIfNeeded(this.timeoutOptions(timeoutMs));
      await locator.hover(this.timeoutOptions(timeoutMs));
    });
  }

  async safeType(locator: Locator, text: string, timeoutMs?: number): Promise<void> {
    await this.runAction('safeType', async () => {
      await this.waitForVisible(locator, timeoutMs);
      await locator.scrollIntoViewIfNeeded(this.timeoutOptions(timeoutMs));
      await locator.pressSequentially(text, this.timeoutOptions(timeoutMs));
    });
  }

  async safeIsVisible(locator: Locator, timeoutMs?: number): Promise<boolean> {
    try {
      await locator.waitFor({
        state: 'visible',
        timeout: timeoutMs ?? this.defaultTimeoutMs,
      });
      return true;
    } catch {
      return false;
    }
  }

  async safeGetAttribute(
    locator: Locator,
    name: string,
    timeoutMs?: number,
  ): Promise<string | null> {
    return this.runAction('safeGetAttribute', async () => {
      await this.waitForVisible(locator, timeoutMs);
      return locator.getAttribute(name, this.timeoutOptions(timeoutMs));
    });
  }

  async safeWaitForUrl(url: string | RegExp, timeoutMs?: number): Promise<void> {
    await this.runAction('safeWaitForUrl', async () => {
      await this.page.waitForURL(url, { timeout: timeoutMs ?? this.defaultTimeoutMs });
    });
  }

  async waitForVisible(locator: Locator, timeoutMs?: number): Promise<void> {
    await locator.waitFor({
      state: 'visible',
      timeout: timeoutMs ?? this.defaultTimeoutMs,
    });
  }

  async waitForHidden(locator: Locator, timeoutMs?: number): Promise<void> {
    await locator.waitFor({
      state: 'hidden',
      timeout: timeoutMs ?? this.defaultTimeoutMs,
    });
  }

  async getText(locator: Locator, timeoutMs?: number): Promise<string> {
    return this.runAction('getText', async () => {
      await this.waitForVisible(locator, timeoutMs);
      const text = await locator.textContent(this.timeoutOptions(timeoutMs));
      return (text ?? '').trim();
    });
  }

  private timeoutOptions(timeoutMs?: number): { timeout: number } {
    return { timeout: timeoutMs ?? this.defaultTimeoutMs };
  }

  private async runAction<T>(name: string, action: () => Promise<T>): Promise<T> {
    log.debug(`[ActionFacade] ${name} started`);
    await ExecutionLogger.info(`ActionFacade.${name} started`);

    try {
      const result = await withRetry(action, { retries: this.retries, delayMs: this.delayMs });
      log.debug(`[ActionFacade] ${name} succeeded`);
      await ExecutionLogger.info(`ActionFacade.${name} succeeded`);
      return result;
    } catch (error) {
      log.error(`[ActionFacade] ${name} failed`, error);
      await ExecutionLogger.error(`ActionFacade.${name} failed`, {
        message: error instanceof Error ? error.message : String(error),
      });
      await this.screenshotOnFailure(name);
      throw error;
    }
  }

  private async screenshotOnFailure(actionName: string): Promise<void> {
    await mkdir(ArtifactPaths.actionFailures, { recursive: true });
    const file = path.join(ArtifactPaths.actionFailures, `${actionName}-${Date.now()}.png`);
    await this.page.screenshot({ path: file, fullPage: true });
    log.warn(`[ActionFacade] Failure screenshot saved: ${file}`);
    await ExecutionLogger.warn(`Failure screenshot saved: ${file}`);
  }
}
