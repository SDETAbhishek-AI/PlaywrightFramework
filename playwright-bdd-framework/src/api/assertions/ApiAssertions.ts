import type { ApiResponse } from '@src/api/models/ApiResponse';

export class ApiAssertions {
  static assertOk<T>(response: ApiResponse<T>): void {
    if (!response.ok) {
      throw new Error(`Expected HTTP success but got ${response.status}`);
    }
  }

  static assertStatus<T>(response: ApiResponse<T>, expected: number): void {
    if (response.status !== expected) {
      throw new Error(`Expected status ${expected} but got ${response.status}`);
    }
  }
}
