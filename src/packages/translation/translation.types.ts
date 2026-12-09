import { ReactNode } from "react";

/** Key → translated text for one locale. */
export type Locale = Record<string, string>;

export type Locales = Record<string, Locale>;

export type TranslationConfig = {
  defaultLocale?: string;
  locale?: string;
};

export type TranslationProviderProps = TranslationConfig & { children?: ReactNode };

export type TranslationContextValue = {
  locale: string;
  setLocale: (locale: string) => void;
  /** Falls back to the default locale, then to the key itself. */
  t: (key: string, locale?: string) => string;
};
