import { ImagePlus } from "lucide-react";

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

export default function TourCard({ id }: TourCardProps) {
  return (
    <div 
      className="overflow-hidden rounded-lg bg-white/95 aspect-[4/3] flex flex-col items-center justify-center border-2 border-dashed border-gray-300"
      data-testid={`card-tour-${id}`}
    >
      <ImagePlus className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-3" />
      <div className="flex gap-2 mb-2">
        <span className="w-2 h-2 rounded-full bg-gray-300"></span>
        <span className="w-2 h-2 rounded-full bg-gray-300"></span>
        <span className="w-2 h-2 rounded-full bg-gray-300"></span>
      </div>
      <p className="text-gray-400 text-sm">Dodaj wycieczke</p>
    </div>
  );
}
