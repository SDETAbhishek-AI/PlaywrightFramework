import { setWorldConstructor, World, type IWorldOptions } from '@cucumber/cucumber';
import type { APIRequestContext, Page } from 'playwright';
import { BrowserManager } from '@src/core/browser/BrowserManager';
import { ApiClient } from '@src/api/clients/ApiClient';
import { AuthFixture, UserFixture } from '@src/fixtures';

export class CustomWorld extends World {
  readonly browserManager = new BrowserManager();
  readonly apiClient = new ApiClient();

  private auth?: AuthFixture;
  private user?: UserFixture;

  constructor(options: IWorldOptions) {
    super(options);
  }

  get page(): Page {
    return this.browserManager.page;
  }

  get request(): APIRequestContext {
    return this.browserManager.request;
  }

  get authFixture(): AuthFixture {
    if (!this.auth) this.auth = new AuthFixture(this.page);
    return this.auth;
  }

  get userFixture(): UserFixture {
    if (!this.user) this.user = new UserFixture();
    return this.user;
  }
}

setWorldConstructor(CustomWorld);
