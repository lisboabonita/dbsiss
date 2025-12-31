import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import heroImage from "@assets/generated_images/Premium_coastal_hero_image_99d92f08.png";
import type { SiteSetting } from "@shared/schema";

export default function HeroSection() {
  const { t, language } = useLanguage();
  const [, navigate] = useLocation();

  const { data: settings = [] } = useQuery<SiteSetting[]>({
    queryKey: ["/api/settings"],
  });

  const getEditableContent = (key: string, fallback: string): string => {
    const setting = settings.find(s => s.key === key);
    if (setting?.value) {
      try {
        const parsed = JSON.parse(setting.value);
        return parsed[language] || parsed.pl || fallback;
      } catch {
        return fallback;
      }
    }
    return fallback;
  };

  const headline = getEditableContent("hero_headline", t.hero.headline);
  const subheading = getEditableContent("hero_subheading", t.hero.subheading);
  const buttonText = getEditableContent("hero_button", t.hero.exploreTours);

  const handleExplore = () => {
    navigate('/tours');
  };

  const handleScrollDown = () => {
    document.getElementById('tours')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/60" />
      </div>
      
      <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl mx-auto w-full">
        <div className="backdrop-blur-md bg-white/10 dark:bg-black/20 rounded-2xl p-6 sm:p-8 lg:p-12 border border-white/20">
          <h1 
            className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-4 sm:mb-6 tracking-tight"
            data-testid="text-hero-headline"
          >
            {headline}
          </h1>
          <p 
            className="text-base sm:text-lg md:text-xl text-white/90 mb-6 sm:mb-8 leading-relaxed max-w-3xl mx-auto"
            data-testid="text-hero-subheading"
          >
            {subheading}
          </p>
          <Button 
            size="lg"
            className="w-full sm:w-auto backdrop-blur-sm bg-primary/90 hover:bg-primary text-primary-foreground px-6 sm:px-8 py-5 sm:py-6 text-base sm:text-lg rounded-full font-semibold border border-primary-border shadow-lg"
            onClick={handleExplore}
            data-testid="button-explore-tours"
          >
            {buttonText}
          </Button>
        </div>
      </div>

      <button
        onClick={handleScrollDown}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/80 hover:text-white transition-colors animate-bounce"
        aria-label="Scroll to tours"
        data-testid="button-scroll-down"
      >
        <ChevronDown className="w-8 h-8" />
      </button>
    </section>
  );
}