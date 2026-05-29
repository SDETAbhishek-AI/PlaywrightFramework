import { z } from 'zod';
import { EnvironmentManager } from './EnvironmentManager';

const BrowserNameSchema = z.enum(['chromium', 'firefox', 'webkit']);
const BrowserChannelSchema = z.enum(['chrome', 'msedge']).optional();

const ConfigSchema = z.object({
  executionEnvironment: z.enum(['local', 'qa', 'uat', 'stage', 'ci']),
  baseUrl: z.string().url(),
  browserName: BrowserNameSchema,
  browserChannel: BrowserChannelSchema,
  headless: z.coerce.boolean().default(true),
  slowMoMs: z.coerce.number().int().min(0).default(0),
  actionTimeoutMs: z.coerce.number().int().min(0).default(30_000),
  navigationTimeoutMs: z.coerce.number().int().min(0).default(30_000),
  trace: z.enum(['on', 'off', 'retain-on-failure']).default('retain-on-failure'),
  video: z.enum(['on', 'off', 'retain-on-failure']).default('retain-on-failure'),
  screenshot: z.enum(['on', 'off', 'only-on-failure']).default('only-on-failure'),
  storageStatePath: z.string().optional(),
  browserArgs: z.array(z.string()).default([]),
  credentials: z.object({
    username: z.string().optional(),
    password: z.string().optional(),
  }),
  apiBaseUrl: z.string().url().optional(),
});

export type AppConfig = z.infer<typeof ConfigSchema>;
export type BrowserName = z.infer<typeof BrowserNameSchema>;

let cached: AppConfig | undefined;

export class ConfigManager {
  static get(): AppConfig {
    if (cached) return cached;

    EnvironmentManager.init();

    const browserRaw = EnvironmentManager.browser.toLowerCase();
    const parsedBrowser = BrowserNameSchema.safeParse(browserRaw);
    if (!parsedBrowser.success) {
      throw new Error(
        `[ConfigManager] Unsupported BROWSER="${EnvironmentManager.browser}". ` +
          `Supported: chromium, firefox, webkit`,
      );
    }

    const channelRaw = EnvironmentManager.getOptional('BROWSER_CHANNEL');
    const parsedChannel = channelRaw
      ? BrowserChannelSchema.safeParse(channelRaw.toLowerCase())
      : { success: true as const, data: undefined };
    if (!parsedChannel.success) {
      throw new Error(
        `[ConfigManager] Unsupported BROWSER_CHANNEL="${channelRaw}". Supported: chrome, msedge`,
      );
    }

    const browserArgsRaw = EnvironmentManager.getOptional('BROWSER_ARGS');
    const browserArgs = browserArgsRaw
      ? browserArgsRaw.split(',').map((arg) => arg.trim()).filter(Boolean)
      : [];

    const raw = {
      executionEnvironment: EnvironmentManager.environment,
      baseUrl: EnvironmentManager.baseUrl,
      browserName: parsedBrowser.data,
      browserChannel: parsedChannel.data,
      headless: EnvironmentManager.get('HEADLESS', 'true'),
      slowMoMs: EnvironmentManager.get('SLOW_MO_MS', '0'),
      actionTimeoutMs: EnvironmentManager.get('ACTION_TIMEOUT_MS', '30000'),
      navigationTimeoutMs: EnvironmentManager.get('NAV_TIMEOUT_MS', '30000'),
      trace: EnvironmentManager.get('TRACE', 'retain-on-failure'),
      video: EnvironmentManager.get('VIDEO', 'retain-on-failure'),
      screenshot: EnvironmentManager.get('SCREENSHOT', 'only-on-failure'),
      storageStatePath: EnvironmentManager.getOptional('STORAGE_STATE_PATH'),
      browserArgs,
      credentials: {
        username: EnvironmentManager.getOptional('DEFAULT_USERNAME'),
        password: EnvironmentManager.getOptional('DEFAULT_PASSWORD'),
      },
      apiBaseUrl: EnvironmentManager.getOptional('API_BASE_URL'),
    };

    cached = ConfigSchema.parse(raw);
    return cached;
  }

  static reset(): void {
    cached = undefined;
    EnvironmentManager.reset();
  }
}
