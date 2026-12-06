import { PassThrough } from 'node:stream';
import Docker from 'dockerode';
import { logger } from './observability';

const docker = new Docker();

const MEMORY_LIMIT_BYTES = 256 * 1024 * 1024; // 256 MB
const CPU_LIMIT_NANOS = 1_000_000_000; // 1 CPU
const COMPILE_TIMEOUT_SECONDS = 10;
// Cap what the worker keeps in memory; the stream is still drained.
const MAX_OUTPUT_BYTES = 1024 * 1024;

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  duration: number;
  /** True when the compilation step exited with a non-zero code. */
  compilationFailed?: boolean;
  /** True when the sandbox itself failed (Docker, image pull, unsupported language). */
  systemError?: boolean;
  /** True when stdout or stderr exceeded MAX_OUTPUT_BYTES and was truncated. */
  outputTruncated?: boolean;
}

export interface LanguageConfig {
  fileName: string;
  compileCommand?: string;
  runCommand: string; // full command, source path already included when needed
}

export const LANGUAGE_CONFIGS: Record<string, LanguageConfig> = {
  python: {
    fileName: 'solution.py',
    runCommand: 'python3 /tmp/solution.py',
  },
  javascript: {
    fileName: 'solution.js',
    runCommand: 'node /tmp/solution.js',
  },
  typescript: {
    fileName: 'solution.ts',
    runCommand: 'tsx /tmp/solution.ts',
  },
  cpp: {
    fileName: 'solution.cpp',
    compileCommand: 'g++ -O2 /tmp/solution.cpp -o /tmp/solution',
    runCommand: '/tmp/solution',
  },
  java: {
    fileName: 'Solution.java',
    compileCommand: 'javac /tmp/Solution.java',
    runCommand: 'java -cp /tmp Solution',
  },
};

// Database language names are free-form ("C++", "Node.js", ...), so map
// common spellings to the configurations above.
const LANGUAGE_ALIASES: Record<string, string> = {
  py: 'python',
  python3: 'python',
  js: 'javascript',
  node: 'javascript',
  nodejs: 'javascript',
  'node.js': 'javascript',
  ts: 'typescript',
  'c++': 'cpp',
  cplusplus: 'cpp',
  cxx: 'cpp',
};

export function getLanguageConfig(languageName: string): LanguageConfig {
  const normalized = languageName.trim().toLowerCase();
  const key = LANGUAGE_ALIASES[normalized] ?? normalized;
  const config = LANGUAGE_CONFIGS[key];

  if (!config) {
    throw new Error(`Language not supported yet: ${languageName}`);
  }

  return config;
}

/**
 * Write a file into the sandbox.
 *
 * The content travels over the exec stdin, so it never passes through a
 * shell and cannot break out of the write. `putArchive` is not usable here:
 * it extracts into the container rootfs, which is hidden by the /tmp tmpfs.
 */
async function writeFileToContainer(
  container: Docker.Container,
  fileName: string,
  content: string
): Promise<void> {
  // `fileName` comes from the fixed LANGUAGE_CONFIGS table, never user input.
  const exec = await container.exec({
    Cmd: ['sh', '-c', `cat > /tmp/${fileName}`],
    AttachStdin: true,
    AttachStdout: false,
    AttachStderr: true,
  });

  const stream = await exec.start({ hijack: true, stdin: true });

  await new Promise<void>((resolve, reject) => {
    stream.on('error', reject);
    stream.on('end', resolve);
    stream.on('close', resolve);
    stream.end(content);
  });

  const inspect = await exec.inspect();
  if (inspect.ExitCode !== 0) {
    throw new Error(`Failed to write ${fileName} into the sandbox`);
  }
}

const LOCAL_IMAGE_BUILD_HINTS: Record<string, string> = {
  'syntaxia/typescript-runner':
    'docker build -f docker/typescript.Dockerfile -t syntaxia/typescript-runner docker/',
};

// An inspect round-trip per test case is pure overhead: an image that was
// present a moment ago is still present. Only a successful check is cached.
const verifiedImages = new Set<string>();

async function ensureImageExists(
  imageName: string,
  traceId?: string
): Promise<void> {
  if (verifiedImages.has(imageName)) return;

  try {
    await docker.getImage(imageName).inspect();
  } catch (error) {
    const statusCode = (error as { statusCode?: number }).statusCode;
    if (statusCode !== 404) {
      throw error;
    }

    if (imageName.startsWith('syntaxia/')) {
      const hint = LOCAL_IMAGE_BUILD_HINTS[imageName];
      throw new Error(
        `Local image ${imageName} is missing.${hint ? ` Build it with: ${hint}` : ' Build it before running submissions.'}`
      );
    }

    logger.info('sandbox_image_pull', { traceId, image: imageName });
    const stream = await docker.pull(imageName);
    await new Promise<void>((resolve, reject) => {
      docker.modem.followProgress(stream, (err: Error | null) => {
        if (err) reject(err);
        else resolve();
      });
    });
    logger.info('sandbox_image_ready', { traceId, image: imageName });
  }

  verifiedImages.add(imageName);
}

/**
 * Pre-pull every configured language image so the first submission of each
 * language does not pay the pull. Failures are logged and never crash the
 * worker (a missing local image is a deployment mistake, not a fatal error).
 */
export async function warmUpSandboxImages(
  imageNames: string[],
  traceId?: string
): Promise<void> {
  await Promise.allSettled(
    [...new Set(imageNames)].map(async (imageName) => {
      try {
        await ensureImageExists(imageName, traceId);
      } catch (error) {
        logger.warn('sandbox_image_warmup_failed', {
          traceId,
          image: imageName,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    })
  );
}

async function demuxStream(
  stream: NodeJS.ReadableStream,
  outputLimitBytes: number
): Promise<{
  stdout: string;
  stderr: string;
  truncated: boolean;
}> {
  return new Promise((resolve, reject) => {
    const stdout = new PassThrough();
    const stderr = new PassThrough();

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let truncated = false;

    const collect = (
      chunk: Buffer | string,
      chunks: Buffer[],
      bytes: number
    ) => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      const nextBytes = bytes + buffer.length;

      if (nextBytes > outputLimitBytes) {
        truncated = true;
        const remaining = outputLimitBytes - bytes;
        if (remaining > 0) {
          chunks.push(buffer.subarray(0, remaining));
        }
      } else {
        chunks.push(buffer);
      }

      return nextBytes;
    };

    stdout.on('data', (chunk) => {
      stdoutBytes = collect(chunk, stdoutChunks, stdoutBytes);
    });
    stderr.on('data', (chunk) => {
      stderrBytes = collect(chunk, stderrChunks, stderrBytes);
    });

    stream.on('end', () =>
      resolve({
        stdout: Buffer.concat(stdoutChunks).toString(),
        stderr: Buffer.concat(stderrChunks).toString(),
        truncated,
      })
    );
    stream.on('error', reject);

    docker.modem.demuxStream(stream, stdout, stderr);
  });
}

export interface SandboxRunOptions {
  /** Wall-clock limit for the run step. */
  timeoutMs?: number;
  /** Data written to input.txt and piped to stdin. */
  stdinInput?: string;
  /** Container memory limit in bytes. */
  memoryLimitBytes?: number;
  /** Maximum bytes captured per output stream. */
  outputLimitBytes?: number;
  /** Correlation id for structured logs. */
  traceId?: string;
}

export async function executeInSandbox(
  code: string,
  languageName: string,
  dockerImage: string,
  options: SandboxRunOptions = {}
): Promise<ExecutionResult> {
  const startTime = Date.now();
  const {
    timeoutMs = 5000,
    stdinInput,
    memoryLimitBytes = MEMORY_LIMIT_BYTES,
    outputLimitBytes = MAX_OUTPUT_BYTES,
    traceId,
  } = options;

  let container: Docker.Container | null = null;

  try {
    const config = getLanguageConfig(languageName);

    await ensureImageExists(dockerImage, traceId);

    container = await docker.createContainer({
      Image: dockerImage,
      Cmd: ['sh', '-c', 'sleep 3600'],
      User: '65534:65534',
      HostConfig: {
        Memory: memoryLimitBytes,
        MemorySwap: memoryLimitBytes, // no swap headroom
        NanoCpus: CPU_LIMIT_NANOS,
        NetworkMode: 'none',
        PidsLimit: 64,
        CapDrop: ['ALL'],
        SecurityOpt: ['no-new-privileges'],
        AutoRemove: false,
        // Cap disk writes: the world-writable paths live in RAM and are
        // size-limited, so a program cannot fill the host disk.
        // `exec` is required for compiled languages (C++/Java binaries).
        Tmpfs: {
          '/tmp': 'rw,exec,size=64m,mode=1777',
          '/var/tmp': 'rw,exec,size=16m,mode=1777',
        },
      },
    });

    await container.start();

    // Write source and input as tar archives: no shell involved.
    await writeFileToContainer(container, config.fileName, code);
    if (stdinInput !== undefined) {
      await writeFileToContainer(container, 'input.txt', stdinInput);
    }

    if (config.compileCommand) {
      const compileExec = await container.exec({
        Cmd: [
          'sh',
          '-c',
          `timeout ${COMPILE_TIMEOUT_SECONDS}s ${config.compileCommand}`,
        ],
        AttachStdout: true,
        AttachStderr: true,
      });
      const compileStream = await compileExec.start({});
      const compileResult = await demuxStream(compileStream, outputLimitBytes);
      const compileInspect = await compileExec.inspect();

      if (compileInspect.ExitCode !== 0) {
        return {
          stdout: compileResult.stdout,
          stderr: compileResult.stderr,
          exitCode: compileInspect.ExitCode ?? -1,
          duration: Date.now() - startTime,
          compilationFailed: true,
          outputTruncated: compileResult.truncated,
        };
      }
    }

    const timeoutSeconds = Math.ceil(timeoutMs / 1000);
    const redirect = stdinInput !== undefined ? '< /tmp/input.txt' : '';
    const runCmd =
      `timeout ${timeoutSeconds}s ${config.runCommand} ${redirect}`.trim();

    const runExec = await container.exec({
      Cmd: ['sh', '-c', runCmd],
      AttachStdout: true,
      AttachStderr: true,
    });

    const runStream = await runExec.start({});
    const result = await demuxStream(runStream, outputLimitBytes);
    const runInspect = await runExec.inspect();

    return {
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: runInspect.ExitCode ?? -1,
      duration: Date.now() - startTime,
      outputTruncated: result.truncated,
    };
  } catch (error) {
    return {
      stdout: '',
      stderr: error instanceof Error ? error.message : String(error),
      exitCode: -1,
      duration: Date.now() - startTime,
      systemError: true,
    };
  } finally {
    if (container) {
      try {
        await container.stop({ t: 0 });
      } catch {
        // already stopped
      }
      try {
        await container.remove({ force: true });
      } catch {
        // already removed
      }
    }
  }
}
