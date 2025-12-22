import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { translations, type Language, type Translations } from "./translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: (completed: boolean) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("language");
      if (saved === "pl" || saved === "en" || saved === "es" || saved === "pt") return saved as Language;
    }
    return "en";
  });

  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("hasCompletedOnboarding") === "true";
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem("hasCompletedOnboarding", hasCompletedOnboarding.toString());
  }, [hasCompletedOnboarding]);

  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ 
      language, 
      setLanguage, 
      t, 
      hasCompletedOnboarding, 
      setHasCompletedOnboarding 
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
