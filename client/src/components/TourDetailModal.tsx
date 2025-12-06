import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, X } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

interface TourDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  tour: {
    id: string;
    title: string;
    category: string;
    price: number;
    originalPrice?: number;
    rating: number;
    image: string;
    description: string;
    onSale?: boolean;
  } | null;
}

export default function TourDetailModal({ isOpen, onClose, tour }: TourDetailModalProps) {
  const { t } = useLanguage();

  if (!tour) return null;

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-5 h-5 ${
          i < rating
            ? "fill-yellow-400 text-yellow-400"
            : "fill-muted text-muted"
        }`}
      />
    ));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden bg-card border-card-border" data-testid="modal-tour-detail">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full transition-colors"
          aria-label="Close"
          data-testid="button-close-modal"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="relative aspect-video w-full overflow-hidden">
          <img
            src={tour.image}
            alt={tour.title}
            className="w-full h-full object-cover"
            data-testid="img-tour-detail"
          />
          <div className="absolute bottom-4 left-4 flex gap-2">
            {tour.onSale && (
              <Badge variant="destructive" className="font-semibold text-sm" data-testid="badge-detail-sale">
                {t.tours.sale}
              </Badge>
            )}
            <Badge className="bg-black/60 text-white backdrop-blur-sm border-0 text-sm" data-testid="badge-detail-category">
              {tour.category}
            </Badge>
          </div>
        </div>

        <div className="p-6 lg:p-8 space-y-6">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl lg:text-3xl font-semibold text-foreground" data-testid="text-detail-title">
              {tour.title}
            </DialogTitle>
          </DialogHeader>

          <div className="flex items-center gap-2">
            {renderStars(tour.rating)}
            <span className="text-muted-foreground ml-2" data-testid="text-detail-rating">
              {tour.rating.toFixed(2)}
            </span>
          </div>

          <p className="text-muted-foreground text-base lg:text-lg leading-relaxed" data-testid="text-detail-description">
            {tour.description}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div className="flex items-baseline gap-3">
              {tour.originalPrice && (
                <span className="text-muted-foreground line-through text-lg" data-testid="text-detail-original-price">
                  €{tour.originalPrice.toFixed(2)}
                </span>
              )}
              <span className="text-3xl lg:text-4xl font-bold text-foreground" data-testid="text-detail-price">
                €{tour.price.toFixed(2)}
              </span>
              <span className="text-muted-foreground">{t.tours.perPerson}</span>
            </div>
            <Button 
              size="lg" 
              onClick={() => window.open(`mailto:lisboabonitatours@gmail.com?subject=Booking: ${tour.title}`, '_blank')}
              data-testid="button-book-tour"
            >
              {t.tours.bookNow}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
