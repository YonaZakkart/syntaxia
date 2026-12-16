export type SubmissionStatusMeta = {
  label: string;
  className: string;
};

const statusStyles: Record<string, string> = {
  QUEUED: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
  RUNNING: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
  PASSED: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  WRONG_ANSWER: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
  TIME_LIMIT_EXCEEDED: 'border-amber-300/25 bg-amber-300/10 text-amber-200',
  MEMORY_LIMIT_EXCEEDED: 'border-amber-300/25 bg-amber-300/10 text-amber-200',
  RUNTIME_ERROR: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
  COMPILATION_ERROR: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
  SYSTEM_ERROR: 'border-white/10 bg-white/5 text-slate-300',
};

export function getSubmissionStatusMeta(
  status: string,
  labels: Record<string, string>
): SubmissionStatusMeta {
  return {
    label: labels[status] ?? labels.UNKNOWN ?? status,
    className:
      statusStyles[status] ?? 'border-white/10 bg-white/5 text-slate-300',
  };
}
