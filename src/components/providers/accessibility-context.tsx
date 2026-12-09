"use client";

import { createContext, useContext, useState } from "react";
import {
  TRANSLATIONS,
  type SupportedLang,
  type UiDictionary,
} from "@/lib/i18n/translations";

interface AccessibilityContextValue {
  lang: SupportedLang;
  setLang: (lang: SupportedLang) => void;
  familyMode: boolean;
  setFamilyMode: (enabled: boolean) => void;
  t: UiDictionary;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(
  null
);

export function AccessibilityProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [lang, setLang] = useState<SupportedLang>("en");
  const [familyMode, setFamilyMode] = useState<boolean>(false);

  return (
    <AccessibilityContext.Provider
      value={{
        lang,
        setLang,
        familyMode,
        setFamilyMode,
        t: TRANSLATIONS[lang],
      }}
    >
      <div className={familyMode ? "text-[16px] leading-relaxed" : undefined}>
        {children}
      </div>
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    return {
      lang: "en",
      setLang: () => undefined,
      familyMode: false,
      setFamilyMode: () => undefined,
      t: TRANSLATIONS.en,
    };
  }
  return ctx;
}
