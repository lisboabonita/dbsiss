import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ReviewsSection from "@/components/ReviewsSection";
import Footer from "@/components/Footer";
import WeatherWidget from "@/components/WeatherWidget";
import { useLanguage } from "@/lib/LanguageContext";
import { Star, Clock, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Tour, SiteSetting } from "@shared/schema";

export default function Home() {
  const { t, language } = useLanguage();

  useEffect(() => {
    fetch("/api/track", { method: "POST" }).catch(() => {});
  }, []);

  const { data: tours = [], isLoading } = useQuery<Tour[]>({
    queryKey: ["/api/tours"],
  });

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

  const languageTours = tours.filter(tour => tour.primaryLanguage === language);
  const featuredTours = languageTours.filter(tour => tour.featured).slice(0, 3);
  const displayTours = featuredTours.length > 0 ? featuredTours : languageTours.slice(0, 3);

  const getTitle = (tour: Tour) => {
    return language === 'pl' && tour.titlePl ? tour.titlePl : tour.title;
  };

  const getDescription = (tour: Tour) => {
    return language === 'pl' && tour.descriptionPl ? tour.descriptionPl : tour.description;
  };

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <HeroSection />

      <div className="fixed bottom-4 right-4 z-40 w-72 hidden lg:block" data-testid="weather-widget-fixed">
        <WeatherWidget />
      </div>

      <section id="tours" className="py-12 sm:py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="lg:hidden mb-8">
            <WeatherWidget />
          </div>
          
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold mb-8 sm:mb-12 text-center text-white" data-testid="text-featured-heading">
            {getEditableContent("tours_title", t.tours.title)}
          </h2>
          
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : displayTours.length === 0 ? (
            <div className="text-center py-12">
              <ImagePlus className="w-16 h-16 text-white/30 mx-auto mb-4" />
              <p className="text-white/60 mb-6">
                {language === 'pl' ? 'Wkrótce dodamy nasze wycieczki!' : 'Tours coming soon!'}
              </p>
              <Link href="/tours">
                <Button>{t.tours.viewAll}</Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {displayTours.map((tour) => (
                  <Link key={tour.id} href="/tours">
                    <div 
                      className="group bg-white/10 backdrop-blur-sm rounded-xl overflow-hidden border border-white/10 hover:border-primary/50 transition-all duration-300 cursor-pointer"
                      data-testid={`tour-card-home-${tour.id}`}
                    >
                      <div className="aspect-video relative overflow-hidden">
                        {tour.images && tour.images.length > 0 ? (
                          <img 
                            src={tour.images[0]} 
                            alt={getTitle(tour)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-white/95 flex flex-col items-center justify-center">
                            <ImagePlus className="w-10 h-10 text-gray-400 mb-2" />
                            <span className="text-gray-400 text-sm">
                              {language === 'pl' ? 'Zdjęcie wkrótce' : 'Photo coming'}
                            </span>
                          </div>
                        )}
                        {tour.onSale && (
                          <span className="absolute top-3 left-3 px-2 py-1 bg-red-500 text-white text-xs rounded">
                            {language === 'pl' ? 'Promocja' : 'Sale'}
                          </span>
                        )}
                      </div>
                      <div className="p-5">
                        <div className="flex items-center gap-2 mb-2">
                          {tour.rating && (
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-white/80 text-sm">{tour.rating.toFixed(1)}</span>
                            </div>
                          )}
                          {tour.duration && (
                            <span className="text-white/50 text-sm flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {language === 'pl' ? `${tour.duration} godz.` : `${tour.duration}h`}
                            </span>
                          )}
                        </div>
                        <h3 className="font-semibold text-white mb-2 group-hover:text-primary transition-colors">
                          {getTitle(tour)}
                        </h3>
                        <p className="text-white/60 text-sm line-clamp-2 mb-4">
                          {getDescription(tour)}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold text-lg">{tour.price}€</span>
                          {Number(tour.originalPrice) > 0 && Number(tour.originalPrice) > Number(tour.price) && (
                            <span className="text-white/40 line-through">{tour.originalPrice}€</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              
              {tours.length > 3 && (
                <div className="text-center mt-10">
                  <Link href="/tours">
                    <Button size="lg" variant="outline" className="text-white border-white/30">
                      {t.tours.viewAll}
                    </Button>
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section id="about">
        <AboutSection />
      </section>

      <section id="reviews">
        <ReviewsSection />
      </section>

      <section id="contact">
        <Footer />
      </section>
    </div>
  );
}
