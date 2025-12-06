import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import heroImage from "@assets/generated_images/Premium_coastal_hero_image_99d92f08.png";

export default function HeroSection() {
  const { t } = useLanguage();

  const handleExplore = () => {
    console.log('Explore Tours clicked');
    document.getElementById('tours')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePrivate = () => {
    console.log('Private Tours clicked');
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
            {t.hero.headline}
          </h1>
          <p 
            className="text-base sm:text-lg md:text-xl text-white/90 mb-6 sm:mb-8 leading-relaxed max-w-3xl mx-auto"
            data-testid="text-hero-subheading"
          >
            {t.hero.subheading}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center">
            <Button 
              size="lg"
              className="w-full sm:w-auto backdrop-blur-sm bg-primary/90 hover:bg-primary text-primary-foreground px-6 sm:px-8 py-5 sm:py-6 text-base sm:text-lg rounded-full font-semibold border border-primary-border shadow-lg"
              onClick={handleExplore}
              data-testid="button-explore-tours"
            >
              {t.hero.exploreTours}
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="w-full sm:w-auto backdrop-blur-sm bg-white/10 hover:bg-white/20 text-white border-white/30 px-6 sm:px-8 py-5 sm:py-6 text-base sm:text-lg rounded-full font-semibold"
              onClick={handlePrivate}
              data-testid="button-private-tours"
            >
              {t.hero.privateTours}
            </Button>
          </div>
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