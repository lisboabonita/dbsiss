import { useLanguage } from "@/lib/LanguageContext";

interface LanguageSwitcherProps {
  isScrolled?: boolean;
}

export default function LanguageSwitcher({ isScrolled = false }: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-2" data-testid="language-switcher">
      <button
        onClick={() => setLanguage("pl")}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-md transition-all border
          ${language === "pl" 
            ? "bg-primary/20 border-primary/50" 
            : isScrolled 
              ? "hover:bg-accent/10 border-border" 
              : "hover:bg-white/10 border-white/20"
          }
        `}
        aria-label="Polski"
        data-testid="button-lang-pl"
      >
        <img src="/attached_assets/image_1765034947343.png" alt="Poland" className="w-5 h-4 rounded-sm object-cover" />
        <span className={`text-sm font-medium hidden sm:inline ${isScrolled ? "text-foreground" : "text-white"}`}>PL</span>
      </button>
      <button
        onClick={() => setLanguage("en")}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-md transition-all border
          ${language === "en" 
            ? "bg-primary/20 border-primary/50" 
            : isScrolled 
              ? "hover:bg-accent/10 border-border" 
              : "hover:bg-white/10 border-white/20"
          }
        `}
        aria-label="English"
        data-testid="button-lang-en"
      >
        <img src="/attached_assets/image_1765034926735.png" alt="United Kingdom" className="w-5 h-4 rounded-sm object-cover" />
        <span className={`text-sm font-medium hidden sm:inline ${isScrolled ? "text-foreground" : "text-white"}`}>EN</span>
      </button>
    </div>
  );
}