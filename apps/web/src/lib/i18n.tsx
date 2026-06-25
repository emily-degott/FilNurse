import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useAuthStore, type UserRole } from '@/auth/auth.store';
import { de } from '@/locales/de';
import { en } from '@/locales/en';

export type Locale = 'de' | 'en';

const STORAGE_KEY = 'filnurse.locale';

const DICTIONARIES: Record<Locale, Record<string, string>> = { de, en };

const DEFAULT_LOCALE_BY_ROLE: Record<UserRole, Locale> = {
  HOSPITAL_ADMIN: 'de',
  AGENCY_ADMIN: 'en',
  OPERATOR: 'de',
};

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: keyof typeof de) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function readStoredLocale(): Locale | null {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'de' || stored === 'en' ? stored : null;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const role = useAuthStore((state) => state.user?.role ?? null);
  // `override` ist gesetzt, sobald der Nutzer die Sprache explizit gewählt
  // hat (persistiert in localStorage) — ohne Override wird die Sprache aus
  // der Rolle abgeleitet, ganz ohne setState-in-Effect-Umweg.
  const [override, setOverride] = useState<Locale | null>(() => readStoredLocale());
  const locale = override ?? (role ? DEFAULT_LOCALE_BY_ROLE[role] : 'de');

  function setLocale(next: Locale) {
    localStorage.setItem(STORAGE_KEY, next);
    setOverride(next);
  }

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      t: (key) => DICTIONARIES[locale][key] ?? DICTIONARIES.de[key] ?? key,
    }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) throw new Error('useLocale muss innerhalb von LocaleProvider verwendet werden.');
  return context;
}
