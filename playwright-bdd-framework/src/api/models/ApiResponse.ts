export type ApiResponse<T = unknown> = {
  status: number;
  ok: boolean;
  body: T;
  headers: Record<string, string>;
};
