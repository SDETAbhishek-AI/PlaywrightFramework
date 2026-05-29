import {
  request,
  type APIRequestContext,
  type APIResponse,
} from 'playwright';
import { ConfigManager } from '@src/config/ConfigManager';
import { log } from '@src/utils/logger';
import { ExecutionLogger } from '@src/core/reporting/ExecutionLogger';
import type { ApiResponse } from '@src/api/models/ApiResponse';

export type RequestOptions = {
  headers?: Record<string, string>;
  params?: Record<string, string>;
  data?: unknown;
};

export class ApiClient {
  private context?: APIRequestContext;

  async init(baseURL?: string): Promise<void> {
    if (this.context) return;

    const cfg = ConfigManager.get();
    const resolvedBaseUrl = baseURL ?? cfg.apiBaseUrl ?? cfg.baseUrl;

    this.context = await request.newContext({
      baseURL: resolvedBaseUrl,
      extraHTTPHeaders: {
        Accept: 'application/json',
      },
    });

    log.info(`[ApiClient] Initialized with baseURL=${resolvedBaseUrl}`);
    await ExecutionLogger.info(`ApiClient initialized`, { baseURL: resolvedBaseUrl });
  }

  async dispose(): Promise<void> {
    await this.context?.dispose();
    this.context = undefined;
  }

  async get<T = unknown>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return this.execute<T>('GET', path, options);
  }

  async post<T = unknown>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return this.execute<T>('POST', path, options);
  }

  async put<T = unknown>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return this.execute<T>('PUT', path, options);
  }

  async delete<T = unknown>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return this.execute<T>('DELETE', path, options);
  }

  private async execute<T>(
    method: string,
    path: string,
    options: RequestOptions,
  ): Promise<ApiResponse<T>> {
    await this.ensureContext();

    log.debug(`[ApiClient] ${method} ${path}`);
    await ExecutionLogger.info(`ApiClient ${method} ${path}`);

    const response = await this.send(method, path, options);
    return this.toApiResponse<T>(response);
  }

  private async send(
    method: string,
    path: string,
    options: RequestOptions,
  ): Promise<APIResponse> {
    await this.ensureContext();
    const ctx = this.context!;

    const requestOptions = {
      headers: options.headers,
      params: options.params,
      data: options.data,
    };

    switch (method) {
      case 'GET':
        return ctx.get(path, requestOptions);
      case 'POST':
        return ctx.post(path, requestOptions);
      case 'PUT':
        return ctx.put(path, requestOptions);
      case 'DELETE':
        return ctx.delete(path, requestOptions);
      default:
        throw new Error(`Unsupported HTTP method: ${method}`);
    }
  }

  private async ensureContext(): Promise<void> {
    if (!this.context) await this.init();
  }

  private async toApiResponse<T>(response: APIResponse): Promise<ApiResponse<T>> {
    const contentType = response.headers()['content-type'] ?? '';
    let body: T;

    if (contentType.includes('application/json')) {
      body = (await response.json()) as T;
    } else {
      body = (await response.text()) as T;
    }

    return {
      status: response.status(),
      ok: response.ok(),
      body,
      headers: response.headers(),
    };
  }
}
