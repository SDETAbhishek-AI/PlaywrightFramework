import type { Page } from 'playwright';
import { AuthWorkflow } from '@src/workflows/AuthWorkflow';

/**
 * Application facade: stable entrypoint from step definitions to workflows.
 * Playwright primitives belong in ActionFacade (used by pages).
 */
export class AppFacade {
  readonly auth: AuthWorkflow;

  constructor(page: Page) {
    this.auth = new AuthWorkflow(page);
  }
}
