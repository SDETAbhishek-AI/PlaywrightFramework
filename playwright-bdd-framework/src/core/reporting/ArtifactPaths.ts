import path from 'node:path';

const root = process.cwd();

export const ArtifactPaths = {
  root: path.join(root, 'artifacts'),
  screenshots: path.join(root, 'artifacts', 'screenshots'),
  traces: path.join(root, 'artifacts', 'traces'),
  videos: path.join(root, 'artifacts', 'videos'),
  actionFailures: path.join(root, 'artifacts', 'action-failures'),
  diagnostics: path.join(root, 'artifacts', 'diagnostics'),
  storageState: path.join(root, 'artifacts', 'storage-state'),
} as const;

export const ReportPaths = {
  root: path.join(root, 'reports'),
  cucumber: path.join(root, 'reports', 'cucumber'),
  cucumberHtml: path.join(root, 'reports', 'cucumber-html'),
  logs: path.join(root, 'reports', 'logs'),
  metadata: path.join(root, 'reports', 'metadata'),
} as const;
