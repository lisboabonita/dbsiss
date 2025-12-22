import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { Country } from "@shared/schema";

interface CountryContextType {
  selectedCountryId: number | null;
  setSelectedCountryId: (id: number | null) => void;
  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: (completed: boolean) => void;
}

const CountryContext = createContext<CountryContextType | undefined>(undefined);

export function CountryProvider({ children }: { children: ReactNode }) {
  const [selectedCountryId, setSelectedCountryId] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("selectedCountryId");
      return saved ? parseInt(saved) : null;
    }
    return null;
  });

  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("hasCompletedOnboarding") === "true";
    }
    return false;
  });

  useEffect(() => {
    if (selectedCountryId !== null) {
      localStorage.setItem("selectedCountryId", selectedCountryId.toString());
    } else {
      localStorage.removeItem("selectedCountryId");
    }
  }, [selectedCountryId]);

  useEffect(() => {
    localStorage.setItem("hasCompletedOnboarding", hasCompletedOnboarding.toString());
  }, [hasCompletedOnboarding]);

  return (
    <CountryContext.Provider value={{ 
      selectedCountryId, 
      setSelectedCountryId, 
      hasCompletedOnboarding, 
      setHasCompletedOnboarding 
    }}>
      {children}
    </CountryContext.Provider>
  );
}

export function useCountry() {
  const context = useContext(CountryContext);
  if (!context) {
    throw new Error("useCountry must be used within a CountryProvider");
  }
  return context;
}
