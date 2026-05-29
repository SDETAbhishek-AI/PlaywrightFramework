import type { Page } from 'playwright';
import { HomePage } from '@src/pages/HomePage';
import { LoginPage } from '@src/pages/LoginPage';
import { TestDataManager } from '@src/testdata/TestDataManager';
import { log } from '@src/utils/logger';
import { ExecutionLogger } from '@src/core/reporting/ExecutionLogger';

/**
 * Workflow layer: orchestrates page objects to express business intent.
 * Step definitions and fixtures delegate here — no business logic in steps.
 */
export class AuthWorkflow {
  private readonly home: HomePage;
  private readonly login: LoginPage;

  constructor(private readonly page: Page) {
    this.home = new HomePage(page);
    this.login = new LoginPage(page);
  }

  async openLoginFromHome(): Promise<void> {
    await this.logFlow('openLoginFromHome');
    await this.home.open();
    await this.home.goToFormAuth();
    await this.login.assertOnLoginPage();
  }

  async login(username: string, password: string): Promise<void> {
    await this.logFlow('login', { username });
    await this.login.assertOnLoginPage();
    await this.login.login(username, password);
    await this.login.assertLoginSuccess();
  }

  async loginAsValidUser(): Promise<void> {
    const user = TestDataManager.getUser('validUser');
    await this.login(user.username, user.password);
  }

  async loginAsAdmin(): Promise<void> {
    const user = TestDataManager.getUser('adminUser');
    await this.login(user.username, user.password);
  }

  async loginExpectingFailure(username: string, password: string): Promise<void> {
    await this.logFlow('loginExpectingFailure', { username });
    await this.login.assertOnLoginPage();
    await this.login.login(username, password);
    await this.login.assertLoginFailure();
  }

  async logout(): Promise<void> {
    await this.logFlow('logout');
    await this.login.logout();
  }

  private async logFlow(flow: string, meta?: Record<string, unknown>): Promise<void> {
    const suffix = meta ? ` ${JSON.stringify(meta)}` : '';
    log.info(`[AuthWorkflow] ${flow}${suffix}`);
    await ExecutionLogger.info(`AuthWorkflow.${flow}`, meta);
  }
}
