import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";
import type { Language } from "@/lib/translations";

const languageOptions: { code: Language; name: string; flag: string; description: string }[] = [
  { code: "pl", name: "Polski", flag: "🇵🇱", description: "Wycieczki po polsku" },
  { code: "en", name: "English", flag: "🇬🇧", description: "Tours in English" },
  { code: "es", name: "Español", flag: "🇪🇸", description: "Tours en español" },
  { code: "pt", name: "Português", flag: "🇵🇹", description: "Passeios em português" },
];

export function OnboardingOverlay() {
  const { language, setLanguage, t, hasCompletedOnboarding, setHasCompletedOnboarding } = useLanguage();
  const [selectedLang, setSelectedLang] = useState<Language>(language);

  const handleLanguageSelect = (lang: Language) => {
    setSelectedLang(lang);
    setLanguage(lang);
  };

  const handleContinue = () => {
    setHasCompletedOnboarding(true);
  };

  if (hasCompletedOnboarding) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center"
        data-testid="onboarding-overlay"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMSIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="relative z-10 w-full max-w-md mx-4 p-8 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.3 }}
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center"
            >
              <Globe className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-white mb-2" data-testid="text-onboarding-welcome">
              {t.onboarding.welcome}
            </h1>
            <p className="text-white/70" data-testid="text-onboarding-subtitle">
              {t.onboarding.subtitle}
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-sm font-medium text-white/80 mb-4 text-center">
              {t.onboarding.selectLanguage}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {languageOptions.map((option) => (
                <button
                  key={option.code}
                  onClick={() => handleLanguageSelect(option.code)}
                  className={`p-4 rounded-xl border transition-all text-left ${
                    selectedLang === option.code
                      ? "bg-blue-600/30 border-blue-400 text-white"
                      : "bg-white/5 border-white/10 text-white/80 hover:bg-white/10"
                  }`}
                  data-testid={`button-language-${option.code}`}
                >
                  <span className="text-2xl mb-1 block">{option.flag}</span>
                  <span className="text-sm font-medium block">{option.name}</span>
                  <span className="text-xs text-white/50 mt-1 block">{option.description}</span>
                </button>
              ))}
            </div>
          </motion.div>

          <div className="mt-6 space-y-4">
            <Button
              onClick={handleContinue}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-6 rounded-xl"
              data-testid="button-onboarding-continue"
            >
              {t.onboarding.continue}
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
            <p className="text-xs text-center text-white/50">
              {t.onboarding.changeAnytime}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
