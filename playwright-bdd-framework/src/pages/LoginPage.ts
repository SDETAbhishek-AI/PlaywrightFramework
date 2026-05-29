import { expect, type Page } from 'playwright';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private readonly heading = () => this.page.getByRole('heading', { name: /login page/i });
  private readonly usernameField = () => this.page.getByLabel('Username');
  private readonly passwordField = () => this.page.getByLabel('Password');
  private readonly loginButton = () => this.page.getByRole('button', { name: /login/i });
  private readonly flashMessage = () => this.page.locator('#flash');
  private readonly logoutLink = () => this.page.getByRole('link', { name: /logout/i });

  constructor(page: Page) {
    super(page, 'LoginPage');
  }

  async assertOnLoginPage(): Promise<void> {
    this.logPage('assertOnLoginPage');
    await this.actions.waitForVisible(this.heading());
  }

  async login(username: string, password: string): Promise<void> {
    this.logPage('login', username);
    await this.actions.safeFill(this.usernameField(), username);
    await this.actions.safeFill(this.passwordField(), password);
    await this.actions.safeClick(this.loginButton());
  }

  async assertLoginSuccess(): Promise<void> {
    this.logPage('assertLoginSuccess');
    const message = await this.actions.getText(this.flashMessage());
    expect(message).toContain('You logged into a secure area');
  }

  async assertLoginFailure(): Promise<void> {
    this.logPage('assertLoginFailure');
    const message = await this.actions.getText(this.flashMessage());
    expect(message).toMatch(/invalid/i);
  }

  async logout(): Promise<void> {
    this.logPage('logout');
    await this.actions.safeClick(this.logoutLink());
    await this.verifyUrl(/login/);
  }
}
