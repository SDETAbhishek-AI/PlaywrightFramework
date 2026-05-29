import { After, Before, Status } from '@cucumber/cucumber';
import type { ITestCaseHookParameter } from '@cucumber/cucumber';
import type { CustomWorld } from '@src/core/world/CustomWorld';
import { ExecutionLogger } from '@src/core/reporting/ExecutionLogger';
import { ReportPaths } from '@src/core/reporting/ArtifactPaths';
import { mkdir } from 'node:fs/promises';

Before(async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  await mkdir(ReportPaths.logs, { recursive: true });
  await ExecutionLogger.init(scenario.pickle.name);
  await this.browserManager.start(scenario.pickle.name);
  await this.apiClient.init();
});

After(async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  const failed = scenario.result?.status === Status.FAILED;
  await this.browserManager.stop({
    scenarioName: scenario.pickle.name,
    failed,
  });
  await this.apiClient.dispose();
  this.userFixture.clear();
});
