import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { X, ImagePlus } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

interface ToursModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ToursModal({ isOpen, onClose }: ToursModalProps) {
  const { t } = useLanguage();

  const tourPlaceholders = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] p-0 overflow-hidden bg-card border-card-border" data-testid="modal-all-tours">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full transition-colors"
          aria-label="Close"
          data-testid="button-close-tours-modal"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="p-6 lg:p-8">
          <DialogHeader className="mb-6">
            <DialogTitle className="font-serif text-2xl lg:text-3xl font-semibold text-foreground" data-testid="text-tours-modal-title">
              {t.tours.title}
            </DialogTitle>
          </DialogHeader>

          <div className="overflow-y-auto max-h-[70vh] pr-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {tourPlaceholders.map((num) => (
                <div
                  key={num}
                  className="overflow-hidden rounded-lg bg-white/95 aspect-[4/3] flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-primary/50 transition-colors cursor-pointer"
                  data-testid={`modal-tour-placeholder-${num}`}
                >
                  <ImagePlus className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mb-2" />
                  <div className="flex gap-1.5 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                  </div>
                  <p className="text-gray-400 text-xs">Wycieczka #{num}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
