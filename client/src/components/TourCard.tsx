import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import TourDetailModal from "./TourDetailModal";

interface TourCardProps {
  id: string;
  title: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  image: string;
  description: string;
  onSale?: boolean;
}

export default function TourCard({
  id,
  title,
  category,
  price,
  originalPrice,
  rating,
  image,
  description,
  onSale = false,
}: TourCardProps) {
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const tourData = { id, title, category, price, originalPrice, rating, image, description, onSale };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating
            ? "fill-yellow-400 text-yellow-400"
            : "fill-muted text-muted"
        }`}
      />
    ));
  };

  return (
    <>
      <Card 
        className="overflow-hidden hover-elevate transition-all duration-300 group bg-card/80 backdrop-blur-sm border-card-border cursor-pointer"
        onClick={() => setIsModalOpen(true)}
        data-testid={`card-tour-${id}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute top-3 right-3 flex gap-2">
            {onSale && (
              <Badge variant="destructive" className="font-semibold" data-testid={`badge-sale-${id}`}>
                {t.tours.sale}
              </Badge>
            )}
            <Badge className="bg-black/60 text-white backdrop-blur-sm border-0" data-testid={`badge-category-${id}`}>
              {category}
            </Badge>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-1" aria-label={`Rating: ${rating} out of 5 stars`}>
            {renderStars(rating)}
            <span className="text-sm text-muted-foreground ml-2" data-testid={`text-rating-${id}`}>
              {rating.toFixed(2)}
            </span>
          </div>

          <div>
            <h3 className="font-serif text-xl lg:text-2xl font-semibold mb-2" data-testid={`text-title-${id}`}>
              {title}
            </h3>
            <p className="text-muted-foreground text-sm line-clamp-2" data-testid={`text-description-${id}`}>
              {description}
            </p>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              {originalPrice && (
                <span className="text-muted-foreground line-through text-sm mr-2" data-testid={`text-original-price-${id}`}>
                  €{originalPrice.toFixed(2)}
                </span>
              )}
              <span className="text-2xl lg:text-3xl font-bold" data-testid={`text-price-${id}`}>
                €{price.toFixed(2)}
              </span>
            </div>
            <span className="text-primary font-medium hover:underline" data-testid={`button-details-${id}`}>
              {t.tours.viewDetails} →
            </span>
          </div>
        </div>
      </Card>

      <TourDetailModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        tour={tourData} 
      />
    </>
  );
}
