const parallel = Number(process.env.CUCUMBER_PARALLEL || 1);

export default {
  default: {
    paths: ['tests/features/**/*.feature'],
    requireModule: ['ts-node/register', 'tsconfig-paths/register'],
    require: ['tests/support/**/*.ts', 'tests/steps/**/*.ts'],
    format: ['progress-bar', 'json:reports/cucumber/cucumber-report.json'],
    formatOptions: {
      snippetInterface: 'async-await',
    },
    publishQuiet: true,
    parallel,
  },
};
