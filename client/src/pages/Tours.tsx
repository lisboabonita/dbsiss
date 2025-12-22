import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ImagePlus, Clock, Euro, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import type { Tour } from "@shared/schema";

function ImageGallery({ images, title }: { images: string[]; title: string }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images || images.length === 0) return null;

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="relative">
      <div className="overflow-hidden rounded-2xl aspect-video bg-white/5">
        <img 
          src={images[currentIndex]} 
          alt={`${title} - ${currentIndex + 1}`}
          className="w-full h-full object-cover transition-opacity duration-300"
        />
      </div>
      
      {images.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
            data-testid="button-gallery-prev"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
            data-testid="button-gallery-next"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2.5 h-2.5 rounded-full transition-colors ${
                  index === currentIndex ? "bg-white" : "bg-white/40 hover:bg-white/60"
                }`}
                data-testid={`button-gallery-dot-${index}`}
              />
            ))}
          </div>
          
          <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/50 text-white text-sm">
            {currentIndex + 1} / {images.length}
          </div>
        </>
      )}
      
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2 mt-3">
          {images.map((img, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`aspect-video rounded-lg overflow-hidden border-2 transition-colors ${
                index === currentIndex ? "border-primary" : "border-transparent hover:border-white/30"
              }`}
              data-testid={`button-thumbnail-${index}`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Tours() {
  const { t, language } = useLanguage();
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);

  useEffect(() => {
    if (selectedTour) {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageType: "tour", tourId: selectedTour.id })
      }).catch(() => {});
    }
  }, [selectedTour]);

  const { data: tours = [], isLoading } = useQuery<Tour[]>({
    queryKey: ["/api/tours"],
  });

  const handleTourClick = (tour: Tour) => {
    setSelectedTour(tour);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setSelectedTour(null);
  };

  const getTitle = (tour: Tour) => {
    return language === 'pl' && tour.titlePl ? tour.titlePl : tour.title;
  };

  const getDescription = (tour: Tour) => {
    return language === 'pl' && tour.descriptionPl ? tour.descriptionPl : tour.description;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-slate-900 to-black">
      <Navigation />
      
      <section className="relative pt-32 pb-16 px-4 sm:px-6">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        
        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-12">
            {selectedTour ? (
              <>
                <button
                  onClick={handleBack}
                  className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  data-testid="button-back-to-tours"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <p className="text-primary/80 text-xs uppercase tracking-wider mb-1">
                    {language === 'pl' ? 'Szczegóły wycieczki' : 'Tour Details'}
                  </p>
                  <h1 className="font-serif text-3xl sm:text-4xl text-white" data-testid="text-tour-detail-title">
                    {getTitle(selectedTour)}
                  </h1>
                </div>
              </>
            ) : (
              <>
                <Link href="/">
                  <button
                    className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                    data-testid="button-back-home"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                </Link>
                <div>
                  <p className="text-primary/80 text-xs uppercase tracking-wider mb-1">
                    {language === 'pl' ? 'Odkryj nasze' : 'Discover our'}
                  </p>
                  <h1 className="font-serif text-3xl sm:text-4xl text-white" data-testid="text-tours-title">
                    {t.tours.title}
                  </h1>
                </div>
              </>
            )}
          </div>

          {selectedTour ? (
            <div className="max-w-3xl mx-auto space-y-8">
              {selectedTour.images && selectedTour.images.length > 0 ? (
                <ImageGallery images={selectedTour.images} title={getTitle(selectedTour)} />
              ) : (
                <div className="overflow-hidden rounded-2xl aspect-video bg-white/5">
                  <div className="w-full h-full flex flex-col items-center justify-center bg-white/95 border-2 border-dashed border-gray-300">
                    <div className="p-6 rounded-full bg-gray-100 mb-4">
                      <ImagePlus className="w-12 h-12 text-gray-400" />
                    </div>
                    <p className="text-gray-400">
                      {language === 'pl' ? 'Zdjęcie główne' : 'Main image'}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-5 h-5 text-primary" />
                    <p className="text-white/70 text-sm uppercase tracking-wider">
                      {language === 'pl' ? 'Czas trwania' : 'Duration'}
                    </p>
                  </div>
                  <p className="text-white text-lg">
                    {selectedTour.duration 
                      ? (language === 'pl' ? `${selectedTour.duration} godzin` : `${selectedTour.duration} hours`)
                      : (language === 'pl' ? 'Do ustalenia' : 'To be confirmed')}
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                  <div className="flex items-center gap-2 mb-3">
                    <Euro className="w-5 h-5 text-primary" />
                    <p className="text-white/70 text-sm uppercase tracking-wider">
                      {language === 'pl' ? 'Cena' : 'Price'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-white text-lg font-bold">{selectedTour.price}€</p>
                    {Number(selectedTour.originalPrice) > 0 && Number(selectedTour.originalPrice) > Number(selectedTour.price) && (
                      <p className="text-white/40 line-through">{selectedTour.originalPrice}€</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-primary" />
                  <p className="text-white/70 text-sm uppercase tracking-wider">
                    {language === 'pl' ? 'Opis wycieczki' : 'Tour Description'}
                  </p>
                </div>
                <p className="text-white/90 leading-relaxed">
                  {getDescription(selectedTour)}
                </p>
              </div>

              {selectedTour.latitude && selectedTour.longitude && (
                <div className="p-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="w-5 h-5 text-primary" />
                    <p className="text-white/70 text-sm uppercase tracking-wider">
                      {language === 'pl' ? 'Lokalizacja' : 'Location'}
                    </p>
                    {selectedTour.locationName && (
                      <span className="text-white/60 text-sm ml-2">- {selectedTour.locationName}</span>
                    )}
                  </div>
                  <div className="aspect-video rounded-lg overflow-hidden">
                    <iframe
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      scrolling="no"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${selectedTour.longitude - 0.02},${selectedTour.latitude - 0.015},${selectedTour.longitude + 0.02},${selectedTour.latitude + 0.015}&layer=mapnik&marker=${selectedTour.latitude},${selectedTour.longitude}`}
                      className="rounded-lg"
                      data-testid="map-tour-location"
                    />
                  </div>
                  <a
                    href={`https://www.google.com/maps?q=${selectedTour.latitude},${selectedTour.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-3 text-primary hover:text-primary/80 transition-colors text-sm"
                    data-testid="link-google-maps"
                  >
                    <MapPin className="w-4 h-4" />
                    {language === 'pl' ? 'Otwórz w Google Maps' : 'Open in Google Maps'}
                  </a>
                </div>
              )}

              <Button 
                size="lg" 
                className="w-full py-6 text-lg"
                onClick={() => window.open(`mailto:lisboabonitatours@gmail.com?subject=${language === 'pl' ? 'Zapytanie' : 'Inquiry'}: ${getTitle(selectedTour)}`, '_blank')}
                data-testid="button-book-tour-detail"
              >
                {t.tours.bookNow}
              </Button>
            </div>
          ) : (
            <>
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                </div>
              ) : tours.length === 0 ? (
                <div className="text-center py-12">
                  <ImagePlus className="w-16 h-16 text-white/30 mx-auto mb-4" />
                  <p className="text-white/60">
                    {language === 'pl' ? 'Wkrótce dodamy nasze wycieczki!' : 'Tours coming soon!'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tours.map((tour) => (
                    <button
                      key={tour.id}
                      onClick={() => handleTourClick(tour)}
                      className="group overflow-hidden rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 hover:border-primary/50 transition-all duration-300 text-left"
                      data-testid={`tour-card-${tour.id}`}
                    >
                      <div className="aspect-video relative overflow-hidden">
                        {tour.images && tour.images.length > 0 ? (
                          <img 
                            src={tour.images[0]} 
                            alt={getTitle(tour)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-white/95 flex flex-col items-center justify-center border-b-2 border-dashed border-gray-300">
                            <ImagePlus className="w-10 h-10 text-gray-400 mb-2" />
                            <span className="text-gray-400 text-sm">
                              {language === 'pl' ? 'Zdjęcie wkrótce' : 'Photo coming'}
                            </span>
                          </div>
                        )}
                        {tour.onSale && (
                          <span className="absolute top-2 left-2 px-2 py-1 bg-red-500 text-white text-xs rounded">
                            {language === 'pl' ? 'Promocja' : 'Sale'}
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-white mb-2 group-hover:text-primary transition-colors">
                          {getTitle(tour)}
                        </h3>
                        <p className="text-white/60 text-sm line-clamp-2 mb-3">
                          {getDescription(tour)}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-primary font-bold">{tour.price}€</span>
                            {Number(tour.originalPrice) > 0 && Number(tour.originalPrice) > Number(tour.price) && (
                              <span className="text-white/40 line-through text-sm">{tour.originalPrice}€</span>
                            )}
                          </div>
                          {tour.duration && (
                            <span className="text-white/40 text-sm flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {language === 'pl' ? `${tour.duration} godz.` : `${tour.duration}h`}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section className="relative">
        <Footer />
      </section>
    </div>
  );
}
