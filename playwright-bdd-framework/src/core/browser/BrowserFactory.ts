import {
  chromium,
  firefox,
  webkit,
  type Browser,
  type BrowserType,
  type LaunchOptions,
} from 'playwright';
import { ConfigManager, type BrowserName } from '@src/config/ConfigManager';
import { log } from '@src/utils/logger';

export class BrowserFactory {
  static browserType(): BrowserType {
    const { browserName } = ConfigManager.get();
    return this.resolveBrowserType(browserName);
  }

  static resolveBrowserType(browserName: BrowserName): BrowserType {
    switch (browserName) {
      case 'chromium':
        return chromium;
      case 'firefox':
        return firefox;
      case 'webkit':
        return webkit;
      default: {
        const exhaustive: never = browserName;
        throw new Error(`[BrowserFactory] Unsupported browser: ${exhaustive}`);
      }
    }
  }

  static async launch(): Promise<Browser> {
    const cfg = ConfigManager.get();
    const browserLabel = cfg.browserChannel
      ? `${cfg.browserName} (${cfg.browserChannel})`
      : cfg.browserName;

    log.info(`Launching Browser: ${browserLabel}`);
    log.info(`Headless: ${cfg.headless}`);

    const launchOptions: LaunchOptions = {
      headless: cfg.headless,
      slowMo: cfg.slowMoMs,
    };

    if (cfg.browserArgs.length > 0) {
      launchOptions.args = cfg.browserArgs;
    }

    if (cfg.browserChannel) {
      launchOptions.channel = cfg.browserChannel;
    }

    return this.browserType().launch(launchOptions);
  }
}
