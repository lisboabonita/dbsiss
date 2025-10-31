import TestimonialCard from '../TestimonialCard';

export default function TestimonialCardExample() {
  return (
    <div className="p-8 max-w-md">
      <TestimonialCard
        id="1"
        quote="We had an amazing experience! The itinerary was perfectly organized, showcasing the city's rich history, culture, and stunning views. Our guide was absolutely fantastic."
        author="Emily J."
        rating={5}
      />
    </div>
  );
}