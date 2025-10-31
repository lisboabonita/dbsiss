import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import TourCard from "@/components/TourCard";
import CategorySection from "@/components/CategorySection";
import AboutSection from "@/components/AboutSection";
import TestimonialCard from "@/components/TestimonialCard";
import Footer from "@/components/Footer";

import palaceImage from "@assets/generated_images/Palace_tour_destination_image_233b7615.png";
import wineImage from "@assets/generated_images/Wine_tour_experience_image_e63deb15.png";
import cityImage from "@assets/generated_images/Walking_tour_city_image_8b2a9d4a.png";
import coastalImage from "@assets/generated_images/Coastal_nature_tour_image_1d704142.png";
import religiousImage from "@assets/generated_images/Religious_site_tour_image_04bb01a5.png";

export default function Home() {
  //todo: remove mock functionality
  const featuredTours = [
    {
      id: "private-tour",
      title: "Private Tour",
      category: "Private Tours",
      price: 450,
      rating: 5,
      image: palaceImage,
      description: "Design your perfect journey with our exclusive private tours. Customized itineraries tailored to your preferences.",
    },
    {
      id: "sintra-tour",
      title: "Royal Heritage Sintra",
      category: "Van Tours",
      price: 99,
      originalPrice: 120,
      rating: 5,
      image: palaceImage,
      description: "Explore the magical palaces and gardens of Sintra, a UNESCO World Heritage site filled with romantic architecture.",
      onSale: true,
    },
    {
      id: "wine-tour",
      title: "Food and Wine",
      category: "Walking Tours",
      price: 130,
      rating: 5,
      image: wineImage,
      description: "Indulge in Portugal's culinary delights with wine tastings and authentic local cuisine experiences.",
    },
    {
      id: "fatima-tour",
      title: "Fátima Tour",
      category: "Van Tours",
      price: 89,
      originalPrice: 100,
      rating: 4.67,
      image: religiousImage,
      description: "Visit the sacred Sanctuary of Fátima, one of the world's most important Catholic pilgrimage sites.",
      onSale: true,
    },
    {
      id: "arrabida-tour",
      title: "Arrábida Wine Tour",
      category: "Van Tours",
      price: 89,
      originalPrice: 100,
      rating: 5,
      image: coastalImage,
      description: "Discover the stunning Arrábida Natural Park with pristine beaches and award-winning wineries.",
      onSale: true,
    },
    {
      id: "lisbon-unveiled",
      title: "Lisbon Unveiled",
      category: "Walking Tours",
      price: 38,
      rating: 4.75,
      image: cityImage,
      description: "Walk through Lisbon's charming neighborhoods, discovering hidden gems and local stories.",
    },
  ];

  //todo: remove mock functionality
  const vanTours = [
    { id: "arrabida-boat", title: "Arrábida Boat Tour", image: coastalImage },
    { id: "nazare", title: "Nazaré Tow & Thrill", image: coastalImage },
    { id: "fishing-villages", title: "Fishing and Surf Villages", image: cityImage },
    { id: "sintra-heritage", title: "Royal Heritage Sintra", image: palaceImage },
  ];

  //todo: remove mock functionality
  const walkingTours = [
    { id: "taste-portugal", title: "Taste of Portugal", image: wineImage },
    { id: "lisbon-walk", title: "Lisbon Unveiled", image: cityImage },
  ];

  //todo: remove mock functionality
  const testimonials = [
    {
      id: "1",
      quote: "We did this fantastic walking tour of Lisbon today with Mauro and really enjoyed it. We went at a gentle pace but covered a lot of ground as he introduced us to the hidden elevators around the city. Very knowledgeable, friendly and funny guide",
      author: "S. Crawford",
      rating: 5,
    },
    {
      id: "2",
      quote: "We had an amazing experience in Lisbon! The itinerary was perfectly organized, showcasing the city's rich history, culture, and stunning views. A special shoutout to our guide, Mauro, who was absolutely fantastic. His knowledge, enthusiasm, and passion made the experience truly unforgettable.",
      author: "Emily J.",
      rating: 5,
    },
    {
      id: "3",
      quote: "Enjoyed a wonderful day exploring Sintra and Cascais with our guide Mauro! He is very knowledgeable and had great stories to share about the castle! We also stopped at two cute towns where he shared some great recommendations with us.",
      author: "Rose Belford Grace",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <HeroSection />

      <section id="tours" className="py-16 lg:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="font-serif text-3xl lg:text-4xl font-semibold mb-12 text-center" data-testid="text-featured-heading">
            Our Signature Experiences
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredTours.map((tour) => (
              <TourCard key={tour.id} {...tour} />
            ))}
          </div>
        </div>
      </section>

      <CategorySection id="van-tours" title="Van Tours" tours={vanTours} />
      
      <CategorySection id="walking-tours" title="Walking Tours" tours={walkingTours} />

      <section id="about">
        <AboutSection />
      </section>

      <section className="py-16 lg:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="font-serif text-3xl lg:text-4xl font-semibold mb-4 text-center" data-testid="text-testimonials-heading">
            We don't like to brag, but we're changing the game
          </h2>
          <p className="text-center text-muted-foreground mb-12 text-lg" data-testid="text-testimonials-subheading">
            See what our guests have to say about their experiences
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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