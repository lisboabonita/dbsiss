import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import TourCard from "@/components/TourCard";
import CategorySection from "@/components/CategorySection";
import AboutSection from "@/components/AboutSection";
import TestimonialCard from "@/components/TestimonialCard";
import Footer from "@/components/Footer";
import { useLanguage } from "@/lib/LanguageContext";
import type { Tour, Testimonial, CategoryTour } from "@shared/schema";

export default function Home() {
  const { t } = useLanguage();

  const { data: tours = [], isLoading: toursLoading } = useQuery<Tour[]>({
    queryKey: ["/api/tours"],
  });

  const { data: testimonials = [], isLoading: testimonialsLoading } = useQuery<Testimonial[]>({
    queryKey: ["/api/testimonials"],
  });

  const { data: vanTours = [] } = useQuery<CategoryTour[]>({
    queryKey: ["/api/category-tours/van-tours"],
  });


  if (toursLoading || testimonialsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/70">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <HeroSection />

      <section id="tours" className="py-12 sm:py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold mb-8 sm:mb-12 text-center text-white" data-testid="text-featured-heading">
            {t.tours.title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {tours.map((tour) => (
              <TourCard key={tour.id} {...tour} />
            ))}
          </div>
        </div>
      </section>

      {vanTours.length > 0 && (
        <CategorySection id="van-tours" titleKey="vanTours" tours={vanTours} />
      )}
      

      <section id="about">
        <AboutSection />
      </section>

      <section className="py-12 sm:py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold mb-3 sm:mb-4 text-center text-white" data-testid="text-testimonials-heading">
            {t.testimonials.title}
          </h2>
          <p className="text-center text-white/80 mb-8 sm:mb-12 text-base sm:text-lg" data-testid="text-testimonials-subheading">
            {t.testimonials.subtitle}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.id} {...testimonial} />
            ))}
          </div>
        </div>
      </section>

      <section id="contact">
        <Footer />
      </section>
    </div>
  );
}