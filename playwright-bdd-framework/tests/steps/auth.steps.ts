import { Given, When, Then } from '@cucumber/cucumber';
import type { CustomWorld } from '@src/core/world/CustomWorld';

/**
 * Step definitions MUST NOT contain business logic.
 * They only bind Gherkin steps to fixtures/workflows.
 */

Given('I am on the login page', async function (this: CustomWorld) {
  await this.authFixture.openLoginPage();
});

When('I login with valid credentials', async function (this: CustomWorld) {
  const user = this.userFixture.useUser('validUser');
  await this.authFixture.login(user.username, user.password);
});

Then('I should be logged in', async function () {
  // Authentication success is asserted in LoginPage via AuthWorkflow during the When step.
});
