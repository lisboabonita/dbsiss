import { useLanguage } from "@/lib/LanguageContext";
import plFlag from "@assets/image_1765034947343.png";
import enFlag from "@assets/image_1765034926735.png";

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
          flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md transition-all
          ${language === "pl" 
            ? "bg-primary/20 ring-1 ring-primary/50" 
            : isScrolled 
              ? "hover:bg-accent/10" 
              : "hover:bg-white/10"
          }
        `}
        aria-label="Polski"
        data-testid="button-lang-pl"
      >
        <img src={plFlag} alt="PL" className="w-6 h-4 rounded-sm object-cover shadow-sm" />
        <span className={`text-xs font-medium hidden sm:inline ${isScrolled ? "text-foreground" : "text-white"}`}>PL</span>
      </button>
      <button
        onClick={() => setLanguage("en")}
        className={`
          flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md transition-all
          ${language === "en" 
            ? "bg-primary/20 ring-1 ring-primary/50" 
            : isScrolled 
              ? "hover:bg-accent/10" 
              : "hover:bg-white/10"
          }
        `}
        aria-label="English"
        data-testid="button-lang-en"
      >
        <img src={enFlag} alt="EN" className="w-6 h-4 rounded-sm object-cover shadow-sm" />
        <span className={`text-xs font-medium hidden sm:inline ${isScrolled ? "text-foreground" : "text-white"}`}>EN</span>
      </button>
    </div>
  );
}