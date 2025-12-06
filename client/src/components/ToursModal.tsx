import { useState, useEffect } from "react";
import { X, ImagePlus, ArrowLeft, MapPin, Clock, Euro, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";

interface ToursModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TourPlaceholder {
  id: number;
  name: string;
}

export default function ToursModal({ isOpen, onClose }: ToursModalProps) {
  const { t } = useLanguage();
  const [selectedTour, setSelectedTour] = useState<TourPlaceholder | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => setIsVisible(true), 10);
    } else {
      setIsVisible(false);
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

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

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      setSelectedTour(null);
      onClose();
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50" data-testid="modal-all-tours">
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
        onClick={handleClose}
      />
      
      {/* Sliding Panel */}
      <div 
        className={`absolute top-0 right-0 h-full w-full sm:w-[480px] lg:w-[580px] transform transition-transform duration-300 ease-out ${isVisible ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950">
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl" />
        </div>

        {/* Content */}
        <div className="relative h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/10">
            {selectedTour ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={handleBack}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  data-testid="button-back-to-tours"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <p className="text-blue-300 text-xs uppercase tracking-wider">Szczegóły</p>
                  <h2 className="font-serif text-xl text-white" data-testid="text-tour-detail-title">
                    {selectedTour.name}
                  </h2>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-gradient-to-br from-blue-500 to-purple-600">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-blue-300 text-xs uppercase tracking-wider">Odkryj</p>
                  <h2 className="font-serif text-xl text-white" data-testid="text-tours-modal-title">
                    {t.tours.title}
                  </h2>
                </div>
              </div>
            )}
            <button
              onClick={handleClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              aria-label="Close"
              data-testid="button-close-tours-modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {selectedTour ? (
              <div className="space-y-6">
                {/* Main Image Placeholder */}
                <div className="overflow-hidden rounded-xl bg-white/5 border border-white/10 aspect-video flex flex-col items-center justify-center backdrop-blur-sm">
                  <div className="p-4 rounded-full bg-white/10 mb-3">
                    <ImagePlus className="w-10 h-10 text-white/40" />
                  </div>
                  <div className="flex gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-white/30 animate-pulse"></span>
                    <span className="w-2 h-2 rounded-full bg-white/30 animate-pulse" style={{animationDelay: '0.2s'}}></span>
                    <span className="w-2 h-2 rounded-full bg-white/30 animate-pulse" style={{animationDelay: '0.4s'}}></span>
                  </div>
                  <p className="text-white/40 text-sm">Zdjęcie główne</p>
                </div>

                {/* Info Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-blue-400" />
                      <p className="text-blue-300 text-xs uppercase tracking-wider">Czas trwania</p>
                    </div>
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/30"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-white/30"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-white/30"></span>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <Euro className="w-4 h-4 text-green-400" />
                      <p className="text-green-300 text-xs uppercase tracking-wider">Cena</p>
                    </div>
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/30"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-white/30"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-white/30"></span>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="p-5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="w-4 h-4 text-purple-400" />
                    <p className="text-purple-300 text-xs uppercase tracking-wider">Opis wycieczki</p>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-white/10 rounded-full w-full"></div>
                    <div className="h-3 bg-white/10 rounded-full w-4/5"></div>
                    <div className="h-3 bg-white/10 rounded-full w-3/5"></div>
                  </div>
                </div>

                {/* Book Button */}
                <Button 
                  size="lg" 
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white border-0 shadow-lg shadow-purple-500/25"
                  onClick={() => window.open(`mailto:lisboabonitatours@gmail.com?subject=Zapytanie: ${selectedTour.name}`, '_blank')}
                  data-testid="button-book-tour-detail"
                >
                  {t.tours.bookNow}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {tourPlaceholders.map((tour) => (
                  <button
                    key={tour.id}
                    onClick={() => handleTourClick(tour)}
                    className="group overflow-hidden rounded-xl bg-white/5 border border-white/10 aspect-square flex flex-col items-center justify-center backdrop-blur-sm hover:bg-white/10 hover:border-white/20 transition-all duration-300"
                    data-testid={`modal-tour-placeholder-${tour.id}`}
                  >
                    <div className="p-3 rounded-full bg-white/10 group-hover:bg-gradient-to-br group-hover:from-blue-500/50 group-hover:to-purple-500/50 transition-all duration-300 mb-3">
                      <ImagePlus className="w-6 h-6 text-white/40 group-hover:text-white/70 transition-colors" />
                    </div>
                    <div className="flex gap-1.5 mb-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-blue-400 transition-colors"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-purple-400 transition-colors"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-cyan-400 transition-colors"></span>
                    </div>
                    <p className="text-white/50 text-xs group-hover:text-white/80 transition-colors">{tour.name}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer Decoration */}
          <div className="p-4 border-t border-white/10">
            <p className="text-center text-white/30 text-xs">Lisboa Bonita Tours</p>
          </div>
        </div>
      </div>
    </div>
  );
}
