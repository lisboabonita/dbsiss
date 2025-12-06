import { useLanguage } from "@/lib/LanguageContext";
import plFlag from "@assets/image_1765034947343.png";
import enFlag from "@assets/image_1765034926735.png";

interface LanguageSwitcherProps {
  isScrolled?: boolean;
}

export default function LanguageSwitcher({ isScrolled = false }: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-0.5" data-testid="language-switcher">
      <button
        onClick={() => setLanguage("pl")}
        className={`
          flex items-center justify-center p-1 rounded transition-all
          ${language === "pl" 
            ? "ring-2 ring-primary/60 ring-offset-1 ring-offset-transparent" 
            : "opacity-70 hover:opacity-100"
          }
        `}
        aria-label="Polski"
        data-testid="button-lang-pl"
      >
        <img src={plFlag} alt="PL" className="w-6 h-4 rounded-sm object-cover" />
      </button>
      <button
        onClick={() => setLanguage("en")}
        className={`
          flex items-center justify-center p-1 rounded transition-all
          ${language === "en" 
            ? "ring-2 ring-primary/60 ring-offset-1 ring-offset-transparent" 
            : "opacity-70 hover:opacity-100"
          }
        `}
        aria-label="English"
        data-testid="button-lang-en"
      >
        <img src={enFlag} alt="EN" className="w-6 h-4 rounded-sm object-cover" />
      </button>
    </div>
  );
}