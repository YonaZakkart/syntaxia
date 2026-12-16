export type DifficultyMeta = {
  label: string;
  className: string;
};

const difficultyStyles: Record<string, string> = {
  VERY_EASY: 'border-teal-400/25 bg-teal-400/10 text-teal-300',
  EASY: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  MEDIUM: 'border-amber-300/25 bg-amber-300/10 text-amber-200',
  ADVANCED: 'border-orange-400/25 bg-orange-400/10 text-orange-200',
  HARD: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
  EXPERT: 'border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-300',
};

export function getDifficultyMeta(
  difficulty: string,
  labels: Record<string, string>
): DifficultyMeta {
  return {
    label: labels[difficulty] ?? labels.UNKNOWN ?? difficulty,
    className:
      difficultyStyles[difficulty] ??
      'border-white/10 bg-white/5 text-slate-300',
  };
}
