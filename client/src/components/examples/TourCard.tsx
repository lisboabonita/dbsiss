import TourCard from '../TourCard';
import palaceImage from '@assets/generated_images/Palace_tour_destination_image_233b7615.png';

export default function TourCardExample() {
  return (
    <div className="p-8 max-w-sm">
      <TourCard
        id="sintra"
        title="Royal Heritage Sintra"
        category="Van Tours"
        price={99}
        originalPrice={120}
        rating={5}
        image={palaceImage}
        description="Explore the magical palaces and gardens of Sintra, a UNESCO World Heritage site filled with romantic architecture."
        onSale={true}
      />
    </div>
  );
}