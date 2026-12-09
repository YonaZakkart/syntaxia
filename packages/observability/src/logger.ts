export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogFormat = 'json' | 'pretty';

export type LogFields = Record<string, unknown>;

export interface LogRecord {
  time: string;
  level: LogLevel;
  service: string;
  msg: string;
  [key: string]: unknown;
}

export interface Logger {
  debug(message: string, fields?: LogFields): void;
  info(message: string, fields?: LogFields): void;
  warn(message: string, fields?: LogFields): void;
  error(message: string, fields?: LogFields): void;
  child(fields: LogFields): Logger;
}

const LEVEL_VALUES: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const REDACTED_KEYS = new Set([
  'authorization',
  'cookie',
  'password',
  'token',
  'accesstoken',
  'refreshtoken',
  'code',
]);

const MAX_STRING_LENGTH = 2000;
const MAX_DEPTH = 4;

function truncate(value: string): string {
  return value.length > MAX_STRING_LENGTH
    ? `${value.slice(0, MAX_STRING_LENGTH)}…`
    : value;
}

export function serializeError(error: unknown): LogFields {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: truncate(error.message),
      stack: error.stack ? truncate(error.stack) : undefined,
    };
  }

  return { message: truncate(String(error)) };
}

function sanitize(value: unknown, depth = 0): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return truncate(value);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (typeof value === 'bigint') return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (value instanceof Error) return serializeError(value);
  if (depth >= MAX_DEPTH) return '[Object]';

  if (Array.isArray(value)) {
    return value.map((item) => sanitize(item, depth + 1));
  }

  if (typeof value === 'object') {
    const result: Record<string, unknown> = {};

    for (const [key, entry] of Object.entries(value)) {
      result[key] = REDACTED_KEYS.has(key.toLowerCase())
        ? '[REDACTED]'
        : sanitize(entry, depth + 1);
    }

    return result;
  }

  return String(value);
}

function resolveLevel(value: string | undefined): LogLevel {
  if (value && value in LEVEL_VALUES) {
    return value as LogLevel;
  }

  return 'info';
}

function resolveFormat(value: string | undefined): LogFormat {
  return value === 'pretty' ? 'pretty' : 'json';
}

function formatField(value: unknown): string {
  return typeof value === 'string' ? value : JSON.stringify(value);
}

/**
 * Human-readable line for local development (`LOG_FORMAT=pretty`):
 *
 *   10:11:12.345 INFO  api request status=200 traceId=abc
 */
export function formatPrettyLine(record: LogRecord): string {
  const time = record.time.slice(11, 23);
  const level = record.level.toUpperCase().padEnd(5);
  const pairs = Object.entries(record)
    .filter(([key]) => !['time', 'level', 'service', 'msg'].includes(key))
    .map(([key, value]) => `${key}=${formatField(value)}`)
    .join(' ');

  return `${time} ${level} ${record.service} ${record.msg}${pairs ? ` ${pairs}` : ''}`;
}

export function createLogger(
  service: string,
  options: { level?: LogLevel; base?: LogFields } = {}
): Logger {
  const level = resolveLevel(options.level ?? process.env.LOG_LEVEL);
  const format = resolveFormat(process.env.LOG_FORMAT);
  const base = sanitize(options.base ?? {}) as LogFields;

  function write(
    entryLevel: LogLevel,
    message: string,
    fields: LogFields = {}
  ): void {
    if (LEVEL_VALUES[entryLevel] < LEVEL_VALUES[level]) return;

    const record: LogRecord = {
      time: new Date().toISOString(),
      level: entryLevel,
      service,
      ...base,
      ...(sanitize(fields) as LogFields),
      msg: message,
    };
    const line =
      format === 'pretty'
        ? `${formatPrettyLine(record)}\n`
        : `${JSON.stringify(record)}\n`;

    if (entryLevel === 'warn' || entryLevel === 'error') {
      process.stderr.write(line);
    } else {
      process.stdout.write(line);
    }
  }

  return {
    debug: (message, fields) => write('debug', message, fields),
    info: (message, fields) => write('info', message, fields),
    warn: (message, fields) => write('warn', message, fields),
    error: (message, fields) => write('error', message, fields),
    child: (fields) =>
      createLogger(service, {
        level,
        base: { ...base, ...(sanitize(fields) as LogFields) },
      }),
  };
}
