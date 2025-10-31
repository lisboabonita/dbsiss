import { Card } from "@/components/ui/card";
import { Star, Quote } from "lucide-react";

interface TestimonialCardProps {
  id: string;
  quote: string;
  author: string;
  rating: number;
}

export default function TestimonialCard({
  id,
  quote,
  author,
  rating,
}: TestimonialCardProps) {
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
    <Card 
      className="p-8 h-full flex flex-col justify-between hover-elevate transition-all duration-300 bg-card/80 backdrop-blur-sm border-card-border"
      data-testid={`card-testimonial-${id}`}
    >
      <div>
        <Quote className="w-10 h-10 text-muted-foreground mb-4" />
        <blockquote className="text-lg italic leading-loose text-foreground mb-6" data-testid={`text-quote-${id}`}>
          "{quote}"
        </blockquote>
      </div>
      
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <span className="font-semibold" data-testid={`text-author-${id}`}>
          {author}
        </span>
        <div className="flex items-center gap-1" aria-label={`Rating: ${rating} out of 5 stars`}>
          {renderStars(rating)}
        </div>
      </div>
    </Card>
  );
}