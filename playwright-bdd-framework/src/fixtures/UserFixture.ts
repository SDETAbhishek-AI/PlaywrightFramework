import { TestDataManager, type UserRecord } from '@src/testdata/TestDataManager';

export type UserContext = {
  current?: UserRecord;
};

/**
 * Manages user-related test state and data access.
 */
export class UserFixture {
  private readonly context: UserContext = {};

  get currentUser(): UserRecord | undefined {
    return this.context.current;
  }

  useUser(key: string): UserRecord {
    const user = TestDataManager.getUser(key);
    this.context.current = user;
    return user;
  }

  clear(): void {
    this.context.current = undefined;
  }
}
