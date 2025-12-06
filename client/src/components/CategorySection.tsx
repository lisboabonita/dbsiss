import { useLanguage } from "@/lib/LanguageContext";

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

  const handleTourClick = (tourId: string) => {
    console.log(`Tour clicked: ${tourId}`);
  };

  return (
    <section className="py-12 sm:py-16 lg:py-24" data-testid={`section-category-${id}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 
          className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold mb-8 sm:mb-12 text-center text-white"
          data-testid={`text-category-title-${id}`}
        >
          {t.categories[titleKey]}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {tours.map((tour, index) => (
            <button
              key={tour.id}
              onClick={() => handleTourClick(tour.id)}
              className={`
                relative overflow-hidden rounded-lg group cursor-pointer
                ${index === 0 ? 'md:col-span-2 aspect-[21/9]' : 'aspect-[16/9]'}
                min-h-[200px] sm:min-h-[300px]
              `}
              data-testid={`button-tour-${tour.id}`}
            >
              <img
                src={tour.image}
                alt={tour.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-300" />
              <div className="absolute inset-0 flex items-center justify-center">
                <h3 
                  className="font-serif text-xl sm:text-2xl lg:text-4xl font-bold text-white text-center px-4 sm:px-6 opacity-90 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-110"
                  data-testid={`text-tour-title-${tour.id}`}
                >
                  {tour.title}
                </h3>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}