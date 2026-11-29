import { type Server, createServer } from 'node:http';
import { logger, metricsRegistry } from './observability';

export function startMetricsServer(
  port: number,
  collect: () => Promise<void>
): Server {
  const server = createServer(async (req, res) => {
    if (req.url === '/metrics') {
      try {
        await collect();
      } catch (error) {
        logger.warn('metrics_collect_failed', {
          error: error instanceof Error ? error.message : String(error),
        });
      }

      res.writeHead(200, {
        'Content-Type': 'text/plain; version=0.0.4',
      });
      res.end(metricsRegistry.render());
      return;
    }

    if (req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok' }));
      return;
    }

    res.writeHead(404);
    res.end();
  });

  server.on('error', (error) => {
    logger.error('metrics_server_error', {
      port,
      error: error.message,
    });
  });

  server.listen(port, () => {
    logger.info('metrics_server_started', { port });
  });

  return server;
}
