import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ImagePlus, Clock, Euro, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

interface TourPlaceholder {
  id: number;
  name: string;
}

export default function Tours() {
  const { t } = useLanguage();
  const [selectedTour, setSelectedTour] = useState<TourPlaceholder | null>(null);

  const tourPlaceholders: TourPlaceholder[] = Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    name: `Wycieczka #${i + 1}`,
  }));

  const handleTourClick = (tour: TourPlaceholder) => {
    setSelectedTour(tour);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setSelectedTour(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-slate-900 to-black">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-16 px-4 sm:px-6">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        
        <div className="relative z-10 max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-12">
            {selectedTour ? (
              <>
                <button
                  onClick={handleBack}
                  className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  data-testid="button-back-to-tours"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <p className="text-primary/80 text-xs uppercase tracking-wider mb-1">Szczegóły wycieczki</p>
                  <h1 className="font-serif text-3xl sm:text-4xl text-white" data-testid="text-tour-detail-title">
                    {selectedTour.name}
                  </h1>
                </div>
              </>
            ) : (
              <>
                <Link href="/">
                  <button
                    className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                    data-testid="button-back-home"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                </Link>
                <div>
                  <p className="text-primary/80 text-xs uppercase tracking-wider mb-1">Odkryj nasze</p>
                  <h1 className="font-serif text-3xl sm:text-4xl text-white" data-testid="text-tours-title">
                    {t.tours.title}
                  </h1>
                </div>
              </>
            )}
          </div>

          {/* Tour Detail View */}
          {selectedTour ? (
            <div className="max-w-3xl mx-auto space-y-8">
              {/* Main Image Placeholder */}
              <div className="overflow-hidden rounded-2xl bg-white/95 aspect-video flex flex-col items-center justify-center border-2 border-dashed border-gray-300">
                <div className="p-6 rounded-full bg-gray-100 mb-4">
                  <ImagePlus className="w-12 h-12 text-gray-400" />
                </div>
                <div className="flex gap-2 mb-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-gray-300"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-gray-300"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-gray-300"></span>
                </div>
                <p className="text-gray-400">Zdjęcie główne</p>
              </div>

              {/* Info Cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-5 h-5 text-primary" />
                    <p className="text-white/70 text-sm uppercase tracking-wider">Czas trwania</p>
                  </div>
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-white/30"></span>
                    <span className="w-2 h-2 rounded-full bg-white/30"></span>
                    <span className="w-2 h-2 rounded-full bg-white/30"></span>
                  </div>
                </div>
                <div className="p-5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                  <div className="flex items-center gap-2 mb-3">
                    <Euro className="w-5 h-5 text-primary" />
                    <p className="text-white/70 text-sm uppercase tracking-wider">Cena</p>
                  </div>
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-white/30"></span>
                    <span className="w-2 h-2 rounded-full bg-white/30"></span>
                    <span className="w-2 h-2 rounded-full bg-white/30"></span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="p-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-primary" />
                  <p className="text-white/70 text-sm uppercase tracking-wider">Opis wycieczki</p>
                </div>
                <div className="space-y-3">
                  <div className="h-4 bg-white/20 rounded-full w-full"></div>
                  <div className="h-4 bg-white/20 rounded-full w-4/5"></div>
                  <div className="h-4 bg-white/20 rounded-full w-3/5"></div>
                  <div className="h-4 bg-white/20 rounded-full w-4/5"></div>
                  <div className="h-4 bg-white/20 rounded-full w-2/5"></div>
                </div>
              </div>

              {/* Book Button */}
              <Button 
                size="lg" 
                className="w-full py-6 text-lg"
                onClick={() => window.open(`mailto:lisboabonitatours@gmail.com?subject=Zapytanie: ${selectedTour.name}`, '_blank')}
                data-testid="button-book-tour-detail"
              >
                {t.tours.bookNow}
              </Button>
            </div>
          ) : (
            /* Tours Grid */
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {tourPlaceholders.map((tour) => (
                <button
                  key={tour.id}
                  onClick={() => handleTourClick(tour)}
                  className="group overflow-hidden rounded-xl bg-white/95 aspect-[4/3] flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-primary/50 hover:bg-white transition-all duration-300"
                  data-testid={`tour-placeholder-${tour.id}`}
                >
                  <div className="p-3 rounded-full bg-gray-100 group-hover:bg-primary/10 transition-all duration-300 mb-3">
                    <ImagePlus className="w-8 h-8 text-gray-400 group-hover:text-primary transition-colors" />
                  </div>
                  <div className="flex gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-gray-300 group-hover:bg-primary/50 transition-colors"></span>
                    <span className="w-2 h-2 rounded-full bg-gray-300 group-hover:bg-primary/50 transition-colors"></span>
                    <span className="w-2 h-2 rounded-full bg-gray-300 group-hover:bg-primary/50 transition-colors"></span>
                  </div>
                  <p className="text-gray-500 text-sm group-hover:text-gray-700 transition-colors">{tour.name}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <section className="relative">
        <Footer />
      </section>
    </div>
  );
}
