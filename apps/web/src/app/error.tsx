'use client';

import { reportClientError } from '@/lib/report-error';
import { useEffect } from 'react';

export default function ErrorPage({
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
    <main className="grid min-h-screen place-items-center px-6">
      <div className="max-w-md text-center">
        <p className="font-mono text-xs tracking-[0.25em] text-brand uppercase">
          Something went wrong
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">
          We hit an unexpected error
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          The error was reported. Try again or head back to the challenges.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            className="h-10 rounded-lg bg-brand px-4 text-sm font-medium text-slate-950 transition hover:bg-brand/90"
            onClick={reset}
            type="button"
          >
            Try again
          </button>
          <a
            className="h-10 rounded-lg border border-white/10 px-4 text-sm leading-10 text-slate-200 transition hover:border-white/20 hover:bg-white/5"
            href="/challenges"
          >
            Back to challenges
          </a>
        </div>
      </div>
    </main>
  );
}
