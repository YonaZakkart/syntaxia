// Galaxy names are canonical English proper nouns, deliberately kept out of
// the i18n dictionaries: they stay the same in EN and ES UI (ADR 022 note,
// contenido/gamificacion.md §7/§9).

export const ZONE_ORDER = [
  'VERY_EASY',
  'EASY',
  'MEDIUM',
  'ADVANCED',
  'HARD',
  'EXPERT',
] as const;

export type ZoneCode = (typeof ZONE_ORDER)[number];

export interface Planet {
  languageName: string;
  slug: string;
  alias: string;
  /** Accent hue for the planet orb artwork. */
  color: string;
}

export interface Universe {
  id: string;
  name: string;
  planets: Planet[];
}

export const UNIVERSES: Universe[] = [
  {
    id: 'cradle',
    name: 'Cradle Nebula',
    planets: [
      {
        languageName: 'Python',
        slug: 'python',
        alias: 'Pythara',
        color: '#38bdf8',
      },
      {
        languageName: 'JavaScript',
        slug: 'javascript',
        alias: 'Javora',
        color: '#facc15',
      },
    ],
  },
  {
    id: 'typed',
    name: 'Typed Constellation',
    planets: [
      {
        languageName: 'TypeScript',
        slug: 'typescript',
        alias: 'Ferrum Prime',
        color: '#818cf8',
      },
    ],
  },
];

export const LANGUAGE_SLUGS: Record<string, string> = Object.fromEntries(
  UNIVERSES.flatMap((u) => u.planets.map((p) => [p.languageName, p.slug]))
);

export const SLUG_TO_LANGUAGE: Record<string, string> = Object.fromEntries(
  UNIVERSES.flatMap((u) => u.planets.map((p) => [p.slug, p.languageName]))
);

export function findPlanet(slug: string): Planet | undefined {
  return UNIVERSES.flatMap((u) => u.planets).find((p) => p.slug === slug);
}

export function slugForLanguage(languageName: string): string {
  return (
    LANGUAGE_SLUGS[languageName] ??
    languageName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  );
}

const GENERIC_ZONE_NAMES: Record<ZoneCode, string> = {
  VERY_EASY: 'First Light Shore',
  EASY: 'Choice Dunes',
  MEDIUM: 'Collection Range',
  ADVANCED: 'Structure Forest',
  HARD: 'Circuit Sea',
  EXPERT: 'Deep Core',
};

export const ZONE_NAMES: Record<string, Record<ZoneCode, string>> = {
  Python: {
    VERY_EASY: 'Echo Plains',
    EASY: 'Decision Dunes',
    MEDIUM: 'Data Ranges',
    ADVANCED: 'Set Forest',
    HARD: 'State Sea',
    EXPERT: 'Pythic Core',
  },
  TypeScript: {
    VERY_EASY: 'Console Harbor',
    EASY: 'Decision Bay',
    MEDIUM: 'Type Range',
    ADVANCED: 'Order Fractures',
    HARD: 'Algorithm Throne',
    EXPERT: 'Deep Core',
  },
};

export function zoneName(languageName: string, difficulty: string): string {
  const known = ZONE_NAMES[languageName];
  if (known && difficulty in known) {
    return known[difficulty as ZoneCode];
  }
  if (difficulty in GENERIC_ZONE_NAMES) {
    return GENERIC_ZONE_NAMES[difficulty as ZoneCode];
  }
  return difficulty;
}
