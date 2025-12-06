import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ImagePlus, Clock, Euro, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";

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
  };

  const handleBack = () => {
    setSelectedTour(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950">
      {/* Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8 pt-16">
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
                <p className="text-blue-300 text-xs uppercase tracking-wider">Szczegóły</p>
                <h1 className="font-serif text-2xl sm:text-3xl text-white" data-testid="text-tour-detail-title">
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
                <p className="text-blue-300 text-xs uppercase tracking-wider">Odkryj</p>
                <h1 className="font-serif text-2xl sm:text-3xl text-white" data-testid="text-tours-title">
                  {t.tours.title}
                </h1>
              </div>
            </>
          )}
        </div>

        {/* Tour Detail View */}
        {selectedTour ? (
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Main Image Placeholder */}
            <div className="overflow-hidden rounded-2xl bg-white/5 border border-white/10 aspect-video flex flex-col items-center justify-center backdrop-blur-sm">
              <div className="p-6 rounded-full bg-white/10 mb-4">
                <ImagePlus className="w-12 h-12 text-white/40" />
              </div>
              <div className="flex gap-2 mb-3">
                <span className="w-2.5 h-2.5 rounded-full bg-white/30 animate-pulse"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-white/30 animate-pulse" style={{animationDelay: '0.2s'}}></span>
                <span className="w-2.5 h-2.5 rounded-full bg-white/30 animate-pulse" style={{animationDelay: '0.4s'}}></span>
              </div>
              <p className="text-white/40">Zdjęcie główne</p>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-5 h-5 text-blue-400" />
                  <p className="text-blue-300 text-sm uppercase tracking-wider">Czas trwania</p>
                </div>
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-white/30"></span>
                  <span className="w-2 h-2 rounded-full bg-white/30"></span>
                  <span className="w-2 h-2 rounded-full bg-white/30"></span>
                </div>
              </div>
              <div className="p-5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Euro className="w-5 h-5 text-green-400" />
                  <p className="text-green-300 text-sm uppercase tracking-wider">Cena</p>
                </div>
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-white/30"></span>
                  <span className="w-2 h-2 rounded-full bg-white/30"></span>
                  <span className="w-2 h-2 rounded-full bg-white/30"></span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-purple-400" />
                <p className="text-purple-300 text-sm uppercase tracking-wider">Opis wycieczki</p>
              </div>
              <div className="space-y-3">
                <div className="h-4 bg-white/10 rounded-full w-full"></div>
                <div className="h-4 bg-white/10 rounded-full w-4/5"></div>
                <div className="h-4 bg-white/10 rounded-full w-3/5"></div>
                <div className="h-4 bg-white/10 rounded-full w-4/5"></div>
                <div className="h-4 bg-white/10 rounded-full w-2/5"></div>
              </div>
            </div>

            {/* Book Button */}
            <Button 
              size="lg" 
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white border-0 shadow-lg shadow-purple-500/25 py-6 text-lg"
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
                className="group overflow-hidden rounded-xl bg-white/5 border border-white/10 aspect-square flex flex-col items-center justify-center backdrop-blur-sm hover:bg-white/10 hover:border-white/20 hover:scale-[1.02] transition-all duration-300"
                data-testid={`tour-placeholder-${tour.id}`}
              >
                <div className="p-4 rounded-full bg-white/10 group-hover:bg-gradient-to-br group-hover:from-blue-500/50 group-hover:to-purple-500/50 transition-all duration-300 mb-4">
                  <ImagePlus className="w-8 h-8 text-white/40 group-hover:text-white/70 transition-colors" />
                </div>
                <div className="flex gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-white/30 group-hover:bg-blue-400 transition-colors"></span>
                  <span className="w-2 h-2 rounded-full bg-white/30 group-hover:bg-purple-400 transition-colors"></span>
                  <span className="w-2 h-2 rounded-full bg-white/30 group-hover:bg-cyan-400 transition-colors"></span>
                </div>
                <p className="text-white/50 text-sm group-hover:text-white/80 transition-colors">{tour.name}</p>
              </button>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-white/30 text-sm">Lisboa Bonita Tours</p>
        </div>
      </div>
    </div>
  );
}
