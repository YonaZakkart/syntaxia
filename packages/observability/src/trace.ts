import { randomUUID } from 'node:crypto';

export const TRACE_ID_HEADER = 'x-trace-id';
const TRACE_ID_PATTERN = /^[A-Za-z0-9._-]{8,128}$/;

export function newTraceId(): string {
  return randomUUID();
}

export function normalizeTraceId(value: string | null | undefined): string {
  if (typeof value === 'string' && TRACE_ID_PATTERN.test(value)) {
    return value;
  }

  return newTraceId();
}
