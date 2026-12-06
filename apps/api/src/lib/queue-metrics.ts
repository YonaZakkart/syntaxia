import { logger, queueJobs } from './observability';
import { executionQueue } from './queue';

export async function collectQueueMetrics(): Promise<void> {
  try {
    const counts = await executionQueue.getJobCounts(
      'waiting',
      'active',
      'failed',
      'delayed',
      'completed'
    );

    for (const [state, value] of Object.entries(counts)) {
      queueJobs.set(value, { state });
    }
  } catch (error) {
    logger.warn('queue_metrics_failed', {
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
