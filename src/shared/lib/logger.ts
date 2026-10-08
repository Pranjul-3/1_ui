/**
 * The ONE place the app logs from — never call `console.*` directly.
 *
 * Logs only show while developing (`npm run dev`, mode "dev"). In the production build
 * (`npm run build:prod`, mode "prod") every method is a no-op: `import.meta.env.MODE` is replaced at build
 * time, so the bundle keeps no logging code, and the build additionally strips any stray `console.*`.
 */

type LogArgs = readonly unknown[];

/** True only in development builds / the dev server. */
export const LOGS_ENABLED = import.meta.env.MODE !== "prod";

const noop = (): void => undefined;

/* eslint-disable no-console -- the logger is the only allowed caller of console.* */
export const logger = {
  /** Detailed diagnostics (payloads, flows). */
  debug: LOGS_ENABLED ? (...args: LogArgs) => console.debug(...args) : noop,
  /** Normal events worth seeing while developing. */
  info: LOGS_ENABLED ? (...args: LogArgs) => console.info(...args) : noop,
  /** Something unexpected but handled (e.g. a fallback was used). */
  warn: LOGS_ENABLED ? (...args: LogArgs) => console.warn(...args) : noop,
  /** A failure. */
  error: LOGS_ENABLED ? (...args: LogArgs) => console.error(...args) : noop,
} as const;
/* eslint-enable no-console */
