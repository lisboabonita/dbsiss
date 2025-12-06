import { type Tour, type Testimonial, type CategoryTour } from "@shared/schema";

export interface IStorage {
  getAllTours(): Promise<Tour[]>;
  getToursByCategory(category: string): Promise<Tour[]>;
  getTour(id: string): Promise<Tour | undefined>;
  getAllTestimonials(): Promise<Testimonial[]>;
  getCategoryTours(category: string): Promise<CategoryTour[]>;
}

export class MemStorage implements IStorage {
  private tours: Tour[];
  private testimonials: Testimonial[];
  private categoryTours: Map<string, CategoryTour[]>;

  constructor() {
    this.tours = [
      {
        id: "private-tour",
        title: "Private Tour",
        category: "Private Tours",
        price: 450,
        rating: 5,
        image: "/attached_assets/generated_images/Palace_tour_destination_image_233b7615.png",
        description: "Design your perfect journey with our exclusive private tours. Customized itineraries tailored to your preferences.",
      },
      {
        id: "sintra-tour",
        title: "Royal Heritage Sintra",
        category: "Van Tours",
        price: 99,
        originalPrice: 120,
        rating: 5,
        image: "/attached_assets/generated_images/Palace_tour_destination_image_233b7615.png",
        description: "Explore the magical palaces and gardens of Sintra, a UNESCO World Heritage site filled with romantic architecture.",
        onSale: true,
      },
      {
        id: "wine-tour",
        title: "Food and Wine",
        category: "Walking Tours",
        price: 130,
        rating: 5,
        image: "/attached_assets/generated_images/Wine_tour_experience_image_e63deb15.png",
        description: "Indulge in Portugal's culinary delights with wine tastings and authentic local cuisine experiences.",
      },
      {
        id: "fatima-tour",
        title: "Fátima Tour",
        category: "Van Tours",
        price: 89,
        originalPrice: 100,
        rating: 4.67,
        image: "/attached_assets/generated_images/Religious_site_tour_image_04bb01a5.png",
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
        image: "/attached_assets/generated_images/Coastal_nature_tour_image_1d704142.png",
        description: "Discover the stunning Arrábida Natural Park with pristine beaches and award-winning wineries.",
        onSale: true,
      },
      {
        id: "lisbon-unveiled",
        title: "Lisbon Unveiled",
        category: "Walking Tours",
        price: 38,
        rating: 4.75,
        image: "/attached_assets/generated_images/Walking_tour_city_image_8b2a9d4a.png",
        description: "Walk through Lisbon's charming neighborhoods, discovering hidden gems and local stories.",
      },
    ];

    this.testimonials = [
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

    this.categoryTours = new Map([
      ["van-tours", [
        { id: "arrabida-boat", title: "Arrábida Boat Tour", image: "/attached_assets/generated_images/Coastal_nature_tour_image_1d704142.png" },
        { id: "nazare", title: "Nazaré Tow & Thrill", image: "/attached_assets/generated_images/Coastal_nature_tour_image_1d704142.png" },
        { id: "fishing-villages", title: "Fishing and Surf Villages", image: "/attached_assets/generated_images/Walking_tour_city_image_8b2a9d4a.png" },
        { id: "sintra-heritage", title: "Royal Heritage Sintra", image: "/attached_assets/generated_images/Palace_tour_destination_image_233b7615.png" },
      ]],
      ["walking-tours", [
        { id: "taste-portugal", title: "Taste of Portugal", image: "/attached_assets/generated_images/Wine_tour_experience_image_e63deb15.png" },
        { id: "lisbon-walk", title: "Lisbon Unveiled", image: "/attached_assets/generated_images/Walking_tour_city_image_8b2a9d4a.png" },
      ]],
    ]);
  }

  async getAllTours(): Promise<Tour[]> {
    return this.tours;
  }

  async getToursByCategory(category: string): Promise<Tour[]> {
    return this.tours.filter(tour => tour.category === category);
  }

  async getTour(id: string): Promise<Tour | undefined> {
    return this.tours.find(tour => tour.id === id);
  }

  async getAllTestimonials(): Promise<Testimonial[]> {
    return this.testimonials;
  }

  async getCategoryTours(category: string): Promise<CategoryTour[]> {
    return this.categoryTours.get(category) || [];
  }
}

export const storage = new MemStorage();