type Level = 'debug' | 'info' | 'warn' | 'error';

const levelOrder: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };

function envLevel(): Level {
  const raw = (process.env.LOG_LEVEL || 'info').toLowerCase();
  if (raw === 'debug' || raw === 'info' || raw === 'warn' || raw === 'error') return raw;
  return 'info';
}

const minLevel = envLevel();

export const log = {
  debug: (...args: unknown[]) => levelOrder[minLevel] <= 10 && console.debug(...args),
  info: (...args: unknown[]) => levelOrder[minLevel] <= 20 && console.info(...args),
  warn: (...args: unknown[]) => levelOrder[minLevel] <= 30 && console.warn(...args),
  error: (...args: unknown[]) => levelOrder[minLevel] <= 40 && console.error(...args),
};

