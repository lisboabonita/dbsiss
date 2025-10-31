interface CategorySectionProps {
  id: string;
  title: string;
  tours: {
    id: string;
    title: string;
    image: string;
  }[];
}

export default function CategorySection({ id, title, tours }: CategorySectionProps) {
  const handleTourClick = (tourId: string) => {
    console.log(`Tour clicked: ${tourId}`);
  };

  return (
    <section className="py-16 lg:py-24" data-testid={`section-category-${id}`}>
      <div className="max-w-7xl mx-auto px-6">
        <h2 
          className="font-serif text-3xl lg:text-4xl font-semibold mb-12 text-center text-white"
          data-testid={`text-category-title-${id}`}
        >
          {title}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tours.map((tour, index) => (
            <button
              key={tour.id}
              onClick={() => handleTourClick(tour.id)}
              className={`
                relative overflow-hidden rounded-lg group cursor-pointer
                ${index === 0 ? 'md:col-span-2 aspect-[21/9]' : 'aspect-[16/9]'}
                min-h-[300px]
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
                  className="font-serif text-2xl lg:text-4xl font-bold text-white text-center px-6 opacity-90 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-110"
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