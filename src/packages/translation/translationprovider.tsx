import { useState, createContext, useMemo } from "react";
import { locales } from "./locales";
import { TranslationContextValue, TranslationProviderProps } from "./translation.types";

export const TranslationContext = createContext<TranslationContextValue | undefined>(undefined);

export const TranslationProvider = ({ children, ...props }: TranslationProviderProps) => {
  const [defaultLocale] = useState(props.defaultLocale ?? "en");
  const [locale, setLocale] = useState(props.locale ?? props.defaultLocale ?? "en");

  const t = (key: string, loc: string = locale) => {
    const requested = loc || locale;
    return locales[requested]?.[key] ?? locales[defaultLocale]?.[key] ?? key;
  };

  const translationValues = useMemo<TranslationContextValue>(() => {
    return {
      locale,
      setLocale,
      t,
    };
  }, [locale, t]);

  return <TranslationContext.Provider value={translationValues}>{children}</TranslationContext.Provider>;
};

export default TranslationProvider;
