import type { Page } from 'playwright';
import { AuthWorkflow } from '@src/workflows/AuthWorkflow';
import { TestDataManager } from '@src/testdata/TestDataManager';
import { ConfigManager } from '@src/config/ConfigManager';

export type AuthState = {
  username: string;
  isAuthenticated: boolean;
};

/**
 * Reusable authentication setup for scenarios requiring logged-in state.
 * Delegates business flows to AuthWorkflow.
 */
export class AuthFixture {
  private state: AuthState = { username: '', isAuthenticated: false };
  private readonly workflow: AuthWorkflow;

  constructor(page: Page) {
    this.workflow = new AuthWorkflow(page);
  }

  get authState(): Readonly<AuthState> {
    return this.state;
  }

  async loginAsValidUser(): Promise<void> {
    await this.workflow.loginAsValidUser();
    const user = TestDataManager.getUser('validUser');
    this.state = { username: user.username, isAuthenticated: true };
  }

  async loginAsAdmin(): Promise<void> {
    await this.workflow.loginAsAdmin();
    const user = TestDataManager.getUser('adminUser');
    this.state = { username: user.username, isAuthenticated: true };
  }

  async login(username: string, password: string): Promise<void> {
    await this.workflow.login(username, password);
    this.state = { username, isAuthenticated: true };
  }

  async loginExpectingFailure(username: string, password: string): Promise<void> {
    await this.workflow.loginExpectingFailure(username, password);
    this.state = { username, isAuthenticated: false };
  }

  async openLoginPage(): Promise<void> {
    await this.workflow.openLoginFromHome();
  }

  async logout(): Promise<void> {
    await this.workflow.logout();
    this.state = { username: '', isAuthenticated: false };
  }

  credentialsFromConfig(): { username: string; password: string } {
    const { credentials } = ConfigManager.get();
    if (!credentials.username || !credentials.password) {
      const user = TestDataManager.getUser('validUser');
      return { username: user.username, password: user.password };
    }
    return { username: credentials.username, password: credentials.password };
  }
}
