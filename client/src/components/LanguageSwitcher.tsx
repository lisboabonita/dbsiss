import { useLanguage } from "@/lib/LanguageContext";

interface LanguageSwitcherProps {
  isScrolled?: boolean;
}

export default function LanguageSwitcher({ isScrolled = false }: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-1" data-testid="language-switcher">
      <button
        onClick={() => setLanguage("pl")}
        className={`
          px-2 py-1 rounded-md text-sm font-medium transition-all
          ${language === "pl" 
            ? "bg-primary text-primary-foreground" 
            : isScrolled 
              ? "hover:bg-accent text-foreground" 
              : "hover:bg-white/10 text-white"
          }
        `}
        aria-label="Polski"
        data-testid="button-lang-pl"
      >
        <span className="flex items-center gap-1">
          <span className="text-lg">🇵🇱</span>
          <span className="hidden sm:inline">PL</span>
        </span>
      </button>
      <button
        onClick={() => setLanguage("en")}
        className={`
          px-2 py-1 rounded-md text-sm font-medium transition-all
          ${language === "en" 
            ? "bg-primary text-primary-foreground" 
            : isScrolled 
              ? "hover:bg-accent text-foreground" 
              : "hover:bg-white/10 text-white"
          }
        `}
        aria-label="English"
        data-testid="button-lang-en"
      >
        <span className="flex items-center gap-1">
          <span className="text-lg">🇬🇧</span>
          <span className="hidden sm:inline">EN</span>
        </span>
      </button>
    </div>
  );
}