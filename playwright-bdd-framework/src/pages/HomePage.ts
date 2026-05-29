import { expect, type Page } from 'playwright';
import { BasePage } from './BasePage';
import { LoginPage } from './LoginPage';
import { ConfigManager } from '@src/config/ConfigManager';

export class HomePage extends BasePage {
  private readonly formAuthLink = () =>
    this.page.getByRole('link', { name: 'Form Authentication' });

  constructor(page: Page) {
    super(page, 'HomePage');
  }

  async open(): Promise<HomePage> {
    const { baseUrl } = ConfigManager.get();
    await this.navigateTo(baseUrl);
    await expect(this.page).toHaveTitle(/The Internet/i);
    return this;
  }

  async goToFormAuth(): Promise<LoginPage> {
    this.logPage('goToFormAuth');
    await this.actions.safeClick(this.formAuthLink());
    return new LoginPage(this.page);
  }
}
