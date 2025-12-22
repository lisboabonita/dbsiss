import { useState, useRef, useEffect } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { ChevronDown } from "lucide-react";
import type { Language } from "@/lib/translations";

interface LanguageSwitcherProps {
  isScrolled?: boolean;
}

const languageLabels: Record<Language, { code: string; name: string; flag: string }> = {
  en: { code: "EN", name: "English", flag: "🇬🇧" },
  pl: { code: "PL", name: "Polski", flag: "🇵🇱" },
  es: { code: "ES", name: "Español", flag: "🇪🇸" },
  pt: { code: "PT", name: "Português", flag: "🇵🇹" },
};

export default function LanguageSwitcher({ isScrolled = false }: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentLang = languageLabels[language];

  return (
    <div className="relative" ref={dropdownRef} data-testid="language-switcher">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all text-sm font-medium
          ${isScrolled 
            ? "hover:bg-accent text-foreground" 
            : "hover:bg-white/10 text-white"
          }
        `}
        aria-label="Select language"
        data-testid="button-language-dropdown"
      >
        <span className="text-base">{currentLang.flag}</span>
        <span>{currentLang.code}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 py-1 w-40 bg-card border border-border rounded-lg shadow-xl z-50">
          {(Object.keys(languageLabels) as Language[]).map((lang) => (
            <button
              key={lang}
              onClick={() => {
                setLanguage(lang);
                setIsOpen(false);
              }}
              className={`
                w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors
                ${language === lang 
                  ? "bg-primary/10 text-primary font-medium" 
                  : "text-foreground hover:bg-accent"
                }
              `}
              data-testid={`button-lang-${lang}`}
            >
              <span className="text-base">{languageLabels[lang].flag}</span>
              <span>{languageLabels[lang].name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}