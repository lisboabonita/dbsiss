import { useLanguage } from "@/lib/LanguageContext";
import { ImagePlus } from "lucide-react";

interface CategorySectionProps {
  id: string;
  titleKey: "vanTours" | "walkingTours";
  tours: {
    id: string;
    title: string;
    image: string;
  }[];
}

export default function CategorySection({ id, titleKey, tours }: CategorySectionProps) {
  const { t } = useLanguage();

  const placeholders = [1, 2, 3, 4];

  return (
    <section className="py-12 sm:py-16 lg:py-24" data-testid={`section-category-${id}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 
          className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold mb-8 sm:mb-12 text-center text-white"
          data-testid={`text-category-title-${id}`}
        >
          {t.categories[titleKey]}
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {placeholders.map((num) => (
            <div
              key={num}
              className="relative overflow-hidden rounded-lg bg-white/95 aspect-[16/9] min-h-[180px] sm:min-h-[220px] flex flex-col items-center justify-center border-2 border-dashed border-gray-300"
              data-testid={`placeholder-tour-${num}`}
            >
              <ImagePlus className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-3" />
              <div className="flex gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                <span className="w-2 h-2 rounded-full bg-gray-300"></span>
              </div>
              <p className="text-gray-400 text-sm">Dodaj zdjęcie #{num}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}