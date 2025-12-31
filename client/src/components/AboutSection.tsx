import { Award, Users, MapPin, ImagePlus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/lib/LanguageContext";
import type { HomepageMedia } from "@shared/schema";

export default function AboutSection() {
  const { t, language } = useLanguage();

  const { data: allMedia = [] } = useQuery<HomepageMedia[]>({
    queryKey: ["/api/media"],
    queryFn: async () => {
      const res = await fetch("/api/media");
      return res.json();
    },
  });

  const aboutImages = allMedia.filter(m => m.section === "about");

  const stats = [
    { icon: MapPin, label: t.about.toursCount, value: "100+" },
    { icon: Award, label: t.about.rating, value: "5.0" },
    { icon: Users, label: t.about.guides, value: "15+" },
  ];

  const renderImage = (index: number, aspect: string) => {
    const image = aboutImages[index];
    if (image) {
      return (
        <img 
          src={image.imageUrl} 
          alt={language === "pl" && image.altTextPl ? image.altTextPl : image.altText || ""}
          className="w-full h-full object-cover"
        />
      );
    }
    return (
      <div className="w-full h-full bg-white/95 flex flex-col items-center justify-center border-2 border-dashed border-gray-300">
        <ImagePlus className="w-8 h-8 text-gray-400 mb-2" />
        <span className="text-gray-400 text-xs">
          {language === "pl" ? `Zdjęcie ${index + 1}` : `Image ${index + 1}`}
        </span>
      </div>
    );
  };

  return (
    <section className="py-12 sm:py-16 lg:py-24" data-testid="section-about">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div>
            <h2 
              className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold mb-4 sm:mb-6 text-white"
              data-testid="text-about-heading"
            >
              {t.about.title}
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-white/90 mb-6 sm:mb-8" data-testid="text-about-description">
              {t.about.description}
            </p>
            
            <div className="grid grid-cols-3 gap-3 sm:gap-6">
              {stats.map((stat, index) => (
                <div 
                  key={index} 
                  className="text-center p-3 sm:p-4 rounded-lg bg-white/5 backdrop-blur-sm"
                  data-testid={`stat-${index}`}
                >
                  <stat.icon className="w-6 h-6 sm:w-8 sm:h-8 mx-auto mb-2 text-primary" />
                  <div className="text-lg sm:text-2xl font-bold mb-1 text-white" data-testid={`stat-value-${index}`}>
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm text-white/70" data-testid={`stat-label-${index}`}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                {renderImage(0, "square")}
              </div>
              <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden">
                {renderImage(1, "landscape")}
              </div>
            </div>
            <div className="space-y-4 pt-8">
              <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden">
                {renderImage(2, "landscape")}
              </div>
              <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                {renderImage(3, "square")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
