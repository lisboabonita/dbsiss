import CategorySection from '../CategorySection';
import wineImage from '@assets/generated_images/Wine_tour_experience_image_e63deb15.png';
import cityImage from '@assets/generated_images/Walking_tour_city_image_8b2a9d4a.png';
import coastalImage from '@assets/generated_images/Coastal_nature_tour_image_1d704142.png';

export default function CategorySectionExample() {
  return (
    <CategorySection
      id="van-tours"
      title="Van Tours"
      tours={[
        { id: 'wine', title: 'Arrábida Wine Tour', image: wineImage },
        { id: 'city', title: 'Fishing Villages', image: cityImage },
        { id: 'coastal', title: 'Coastal Adventure', image: coastalImage },
      ]}
    />
  );
}