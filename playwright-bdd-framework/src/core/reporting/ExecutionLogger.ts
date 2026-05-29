import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { ReportPaths } from './ArtifactPaths';

export class ExecutionLogger {
  private static logFilePath?: string;

  static async init(scenarioName: string): Promise<void> {
    await mkdir(ReportPaths.logs, { recursive: true });
    const safeName = scenarioName.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 80);
    this.logFilePath = path.join(ReportPaths.logs, `${safeName}-${Date.now()}.log`);
  }

  static async write(level: string, message: string, meta?: unknown): Promise<void> {
    if (!this.logFilePath) return;
    const line = `[${new Date().toISOString()}] [${level}] ${message}${
      meta !== undefined ? ` ${JSON.stringify(meta)}` : ''
    }\n`;
    await appendFile(this.logFilePath, line, 'utf8');
  }

  static async info(message: string, meta?: unknown): Promise<void> {
    await this.write('INFO', message, meta);
  }

  static async warn(message: string, meta?: unknown): Promise<void> {
    await this.write('WARN', message, meta);
  }

  static async error(message: string, meta?: unknown): Promise<void> {
    await this.write('ERROR', message, meta);
  }
}
