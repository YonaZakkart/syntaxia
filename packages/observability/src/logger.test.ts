import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createLogger, formatPrettyLine } from './logger';

function capture(run: () => void): { stdout: string; stderr: string } {
  let stdout = '';
  let stderr = '';
  const originalStdout = process.stdout.write;
  const originalStderr = process.stderr.write;

  process.stdout.write = ((chunk: string | Uint8Array) => {
    stdout += String(chunk);
    return true;
  }) as typeof process.stdout.write;
  process.stderr.write = ((chunk: string | Uint8Array) => {
    stderr += String(chunk);
    return true;
  }) as typeof process.stderr.write;

  try {
    run();
  } finally {
    process.stdout.write = originalStdout;
    process.stderr.write = originalStderr;
  }

  return { stdout, stderr };
}

function parseLine(line: string): Record<string, unknown> {
  return JSON.parse(line.trim()) as Record<string, unknown>;
}

describe('structured logger', () => {
  it('writes JSON with service, level and fields', () => {
    const logger = createLogger('api', { level: 'debug' });
    const { stdout } = capture(() => {
      logger.info('request', { traceId: 'trace-1', status: 200 });
    });

    const record = parseLine(stdout);
    assert.equal(record.level, 'info');
    assert.equal(record.service, 'api');
    assert.equal(record.msg, 'request');
    assert.equal(record.traceId, 'trace-1');
    assert.equal(record.status, 200);
    assert.equal(typeof record.time, 'string');
  });

  it('redacts secrets and user code', () => {
    const logger = createLogger('api', { level: 'debug' });
    const { stdout } = capture(() => {
      logger.info('safe', {
        token: 'secret',
        authorization: 'Bearer x',
        code: 'print(1)',
        nested: { password: 'p' },
      });
    });

    const record = parseLine(stdout);
    assert.equal(record.token, '[REDACTED]');
    assert.equal(record.authorization, '[REDACTED]');
    assert.equal(record.code, '[REDACTED]');
    assert.deepEqual(record.nested, { password: '[REDACTED]' });
  });

  it('filters below the configured level', () => {
    const logger = createLogger('api', { level: 'warn' });
    const { stdout, stderr } = capture(() => {
      logger.info('hidden');
      logger.warn('visible');
    });

    assert.equal(stdout, '');
    assert.equal(parseLine(stderr).msg, 'visible');
  });

  it('serializes errors without leaking the stack as a string', () => {
    const logger = createLogger('api', { level: 'debug' });
    const { stderr } = capture(() => {
      logger.error('boom', { error: new Error('bad') });
    });

    const record = parseLine(stderr);
    const error = record.error as Record<string, unknown>;
    assert.equal(error.name, 'Error');
    assert.equal(error.message, 'bad');
    assert.match(String(error.stack), /bad/);
  });

  it('formats pretty lines for local development', () => {
    const line = formatPrettyLine({
      time: '2026-12-09T10:11:12.345Z',
      level: 'info',
      service: 'api',
      msg: 'request',
      status: 200,
      traceId: 'abc',
    });

    assert.equal(line, '10:11:12.345 INFO  api request status=200 traceId=abc');
  });

  it('uses pretty output when LOG_FORMAT=pretty', () => {
    const original = process.env.LOG_FORMAT;
    process.env.LOG_FORMAT = 'pretty';

    try {
      const logger = createLogger('api', { level: 'debug' });
      const { stdout } = capture(() => {
        logger.info('hello', { status: 200 });
      });

      assert.match(stdout, /INFO\s+api hello status=200/);
      assert.throws(() => JSON.parse(stdout.trim()));
    } finally {
      if (original === undefined)
        Reflect.deleteProperty(process.env, 'LOG_FORMAT');
      else process.env.LOG_FORMAT = original;
    }
  });

  it('merges child fields', () => {
    const logger = createLogger('worker', { level: 'debug' }).child({
      traceId: 'trace-child',
      submissionId: 'sub-1',
    });
    const { stdout } = capture(() => {
      logger.info('job');
    });

    const record = parseLine(stdout);
    assert.equal(record.traceId, 'trace-child');
    assert.equal(record.submissionId, 'sub-1');
  });
});
