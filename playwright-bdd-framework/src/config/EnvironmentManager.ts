import { existsSync } from 'node:fs';
import path from 'node:path';
import { config as dotenvConfig } from 'dotenv';
import { log } from '@src/utils/logger';

export type ExecutionEnvironment = 'local' | 'qa' | 'uat' | 'stage' | 'ci';

let loaded = false;
let currentEnv: ExecutionEnvironment = 'local';
let loadedFile = '.env';

export class EnvironmentManager {
  static get environment(): ExecutionEnvironment {
    return currentEnv;
  }

  static get isCI(): boolean {
    return currentEnv === 'ci';
  }

  static get isLocal(): boolean {
    return currentEnv === 'local';
  }

  static get envFile(): string {
    return loadedFile;
  }

  static get baseUrl(): string {
    this.init();
    return this.require('BASE_URL');
  }

  static get browser(): string {
    this.init();
    return this.require('BROWSER');
  }

  static getOptional(key: string): string | undefined {
    this.init();
    const value = process.env[key];
    return value?.trim() || undefined;
  }

  static get(key: string, defaultValue?: string): string {
    this.init();
    const value = process.env[key]?.trim();
    if (value) return value;
    if (defaultValue !== undefined) return defaultValue;
    throw new Error(`Missing required environment variable: ${key}`);
  }

  static resolve(): ExecutionEnvironment {
    const raw = (process.env.TEST_ENV || process.env.NODE_ENV || 'local').toLowerCase();

    if (raw === 'ci') return 'ci';
    if (raw === 'qa') return 'qa';
    if (raw === 'uat') return 'uat';
    if (raw === 'stage' || raw === 'staging') return 'stage';
    return 'local';
  }

  static init(): void {
    if (loaded) return;

    currentEnv = this.resolve();
    const root = process.cwd();

    if (currentEnv === 'ci' || currentEnv === 'local') {
      loadedFile = '.env';
      dotenvConfig({ path: path.join(root, loadedFile) });
    } else {
      const envFilePath = path.join(root, `.env.${currentEnv}`);
      if (existsSync(envFilePath)) {
        loadedFile = `.env.${currentEnv}`;
        dotenvConfig({ path: envFilePath });
      } else {
        loadedFile = '.env';
        dotenvConfig({ path: path.join(root, loadedFile) });
        log.warn(
          `[EnvironmentManager] ${envFilePath} not found; falling back to ${loadedFile}`,
        );
      }
    }

    this.validate();
    loaded = true;

    log.info(`Loaded Environment: ${currentEnv.toUpperCase()}`);
    log.info(`Loaded File: ${loadedFile}`);
  }

  static validate(): void {
    this.require('BASE_URL');
    this.require('BROWSER');
  }

  static reset(): void {
    loaded = false;
    currentEnv = 'local';
    loadedFile = '.env';
  }

  private static require(key: string): string {
    const value = process.env[key]?.trim();
    if (!value) {
      throw new Error(
        `[EnvironmentManager] Missing required variable "${key}" in ${loadedFile}. ` +
          `Ensure ${key} is set for environment "${currentEnv}".`,
      );
    }
    return value;
  }
}
