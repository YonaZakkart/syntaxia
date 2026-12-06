'use client';

import { reportClientError } from '@/lib/report-error';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportClientError({
      message: error.message,
      stack: error.stack,
      digest: error.digest,
    });
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          backgroundColor: '#020617',
          color: '#f1f5f9',
          fontFamily: 'system-ui, sans-serif',
          margin: 0,
        }}
      >
        <main
          style={{
            alignItems: 'center',
            display: 'grid',
            minHeight: '100vh',
            padding: '1.5rem',
            placeItems: 'center',
          }}
        >
          <div style={{ maxWidth: '28rem', textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Application error</h1>
            <p
              style={{
                color: '#94a3b8',
                fontSize: '0.875rem',
                lineHeight: 1.6,
                marginTop: '0.5rem',
              }}
            >
              The error was reported. Reload the page to continue.
            </p>
            <button
              onClick={reset}
              style={{
                backgroundColor: '#34d399',
                border: 0,
                borderRadius: '0.5rem',
                color: '#020617',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: 600,
                marginTop: '1.5rem',
                padding: '0.625rem 1rem',
              }}
              type="button"
            >
              Reload
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
