type ClientErrorInput = {
  message: string;
  stack?: string;
  digest?: string;
};

export function reportClientError({
  message,
  stack,
  digest,
}: ClientErrorInput): void {
  if (typeof window === 'undefined') return;

  const payload = {
    message: (message || 'Unknown client error').slice(0, 500),
    stack: stack?.slice(0, 4000),
    digest: digest?.slice(0, 200),
    // Drop query and hash: they can carry tokens or user-specific data.
    url: `${window.location.origin}${window.location.pathname}`.slice(0, 500),
    userAgent: navigator.userAgent.slice(0, 300),
  };

  void fetch('/api/telemetry/errors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => undefined);
}
