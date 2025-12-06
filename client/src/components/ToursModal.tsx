import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { X, ImagePlus, ArrowLeft } from "lucide-react";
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
    setSelectedTour(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] p-0 overflow-hidden bg-card border-card-border" data-testid="modal-all-tours">
        <DialogDescription className="sr-only">Lista dostępnych wycieczek</DialogDescription>
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full transition-colors"
          aria-label="Close"
          data-testid="button-close-tours-modal"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="p-6 lg:p-8">
          {selectedTour ? (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleBack}
                  className="p-2 rounded-full hover:bg-muted transition-colors"
                  data-testid="button-back-to-tours"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <DialogHeader>
                  <DialogTitle className="font-serif text-2xl lg:text-3xl font-semibold text-foreground" data-testid="text-tour-detail-title">
                    {selectedTour.name}
                  </DialogTitle>
                </DialogHeader>
              </div>

              <div className="overflow-y-auto max-h-[60vh]">
                <div className="overflow-hidden rounded-lg bg-white/95 aspect-video flex flex-col items-center justify-center border-2 border-dashed border-gray-300 mb-6">
                  <ImagePlus className="w-16 h-16 text-gray-400 mb-3" />
                  <div className="flex gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                    <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                    <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                  </div>
                  <p className="text-gray-400 text-sm">Dodaj zdjęcie główne</p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-muted/50 border-2 border-dashed border-gray-300">
                    <p className="text-gray-400 text-sm mb-2 font-medium">Opis wycieczki:</p>
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-muted/50 border-2 border-dashed border-gray-300">
                    <p className="text-gray-400 text-sm mb-2 font-medium">Cena:</p>
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-muted/50 border-2 border-dashed border-gray-300">
                    <p className="text-gray-400 text-sm mb-2 font-medium">Czas trwania:</p>
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                    </div>
                  </div>

                  <Button 
                    size="lg" 
                    className="w-full"
                    onClick={() => window.open(`mailto:lisboabonitatours@gmail.com?subject=Zapytanie: ${selectedTour.name}`, '_blank')}
                    data-testid="button-book-tour-detail"
                  >
                    {t.tours.bookNow}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <DialogHeader className="mb-6">
                <DialogTitle className="font-serif text-2xl lg:text-3xl font-semibold text-foreground" data-testid="text-tours-modal-title">
                  {t.tours.title}
                </DialogTitle>
              </DialogHeader>

              <div className="overflow-y-auto max-h-[70vh] pr-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {tourPlaceholders.map((tour) => (
                    <button
                      key={tour.id}
                      onClick={() => handleTourClick(tour)}
                      className="overflow-hidden rounded-lg bg-white/95 aspect-[4/3] flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer"
                      data-testid={`modal-tour-placeholder-${tour.id}`}
                    >
                      <ImagePlus className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mb-2" />
                      <div className="flex gap-1.5 mb-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                      </div>
                      <p className="text-gray-400 text-xs">{tour.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
