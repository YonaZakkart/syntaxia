'use client';

import { type Messages, en } from '@/messages/en';
import { es } from '@/messages/es';
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type Locale = 'en' | 'es';

const STORAGE_KEY = 'syntaxia.locale';
const dictionaries: Record<Locale, Messages> = { en, es };

function detectLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    // Storage may be unavailable; fall through to the browser language.
  }
  return window.navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
}

type LocaleContextValue = {
  locale: Locale;
  messages: Messages;
  setLocale: (locale: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');

  useEffect(() => {
    setLocaleState(detectLocale());
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Non-fatal: the in-memory choice still applies for this session.
    }
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, messages: dictionaries[locale], setLocale }),
    [locale, setLocale]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error('useLocale must be used within LocaleProvider');
  return context;
}

export function LocaleSelector({ className }: { className?: string }) {
  const { locale, setLocale, messages } = useLocale();

  return (
    <div className={className}>
      <span className="sr-only">{messages.landing.languageLabel}</span>
      {(['en', 'es'] as const).map((value) => (
        <button
          aria-pressed={locale === value}
          className={
            locale === value
              ? 'min-h-11 rounded-lg bg-white/10 px-2.5 text-slate-100'
              : 'min-h-11 rounded-lg px-2.5 text-slate-400 transition hover:text-white'
          }
          key={value}
          onClick={() => setLocale(value)}
          type="button"
        >
          {value.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
