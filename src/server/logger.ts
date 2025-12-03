export type LogLevel = "info" | "warn" | "error" | "debug";

const log = (level: LogLevel, message: string, meta?: Record<string, unknown>) => {
  if (process.env.NODE_ENV === "test" && level === "debug") return;
  // eslint-disable-next-line no-console
  console[level === "debug" ? "log" : level]({ level, message, ...meta });
};

export const logger = {
  info: (message: string, meta?: Record<string, unknown>) => log("info", message, meta),
  warn: (message: string, meta?: Record<string, unknown>) => log("warn", message, meta),
  error: (message: string, meta?: Record<string, unknown>) => log("error", message, meta),
  debug: (message: string, meta?: Record<string, unknown>) => log("debug", message, meta),
};
