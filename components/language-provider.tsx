"use client";

import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import type { Language } from "@/lib/i18n";

type LanguageContextValue = {
  language: Language;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
);

/** The language comes from the route (/pt, /en, /es), so there is no client state. */
export function LanguageProvider({
  children,
  language,
}: {
  children: ReactNode;
  language: Language;
}) {
  const value = useMemo(() => ({ language }), [language]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }

  return context;
}
