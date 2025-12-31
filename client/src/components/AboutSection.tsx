import { Award, Users, MapPin, ImagePlus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/lib/LanguageContext";
import type { HomepageMedia, SiteSetting } from "@shared/schema";

interface AboutStats {
  stat1Value: string;
  stat1LabelPl: string;
  stat1LabelEn: string;
  stat1LabelEs: string;
  stat1LabelPt: string;
  stat2Value: string;
  stat2LabelPl: string;
  stat2LabelEn: string;
  stat2LabelEs: string;
  stat2LabelPt: string;
  stat3Value: string;
  stat3LabelPl: string;
  stat3LabelEn: string;
  stat3LabelEs: string;
  stat3LabelPt: string;
}

const defaultStats: AboutStats = {
  stat1Value: "100+",
  stat1LabelPl: "Wycieczek",
  stat1LabelEn: "Tours",
  stat1LabelEs: "Tours",
  stat1LabelPt: "Passeios",
  stat2Value: "5.0",
  stat2LabelPl: "Ocena 5 gwiazdek",
  stat2LabelEn: "5 Star Rating",
  stat2LabelEs: "Calificación 5 estrellas",
  stat2LabelPt: "Avaliação 5 estrelas",
  stat3Value: "15+",
  stat3LabelPl: "Ekspertów przewodników",
  stat3LabelEn: "Expert Guides",
  stat3LabelEs: "Guías expertos",
  stat3LabelPt: "Guias especialistas",
};

export default function AboutSection() {
  const { t, language } = useLanguage();

  const { data: allMedia = [] } = useQuery<HomepageMedia[]>({
    queryKey: ["/api/media"],
    queryFn: async () => {
      const res = await fetch("/api/media");
      return res.json();
    },
  });

  const { data: settings = [] } = useQuery<SiteSetting[]>({
    queryKey: ["/api/settings"],
    queryFn: async () => {
      const res = await fetch("/api/settings");
      return res.json();
    },
  });

  const getEditableContent = (key: string, fallback: string): string => {
    const setting = settings.find(s => s.key === key);
    if (setting?.value) {
      try {
        const parsed = JSON.parse(setting.value);
        return parsed[language] || parsed.pl || fallback;
      } catch {
        return fallback;
      }
    }
    return fallback;
  };

  const aboutTitle = getEditableContent("about_title", t.about.title);
  const aboutDescription = getEditableContent("about_description", t.about.description);

  const aboutImages = allMedia.filter(m => m.section === "about");

  let statsData = defaultStats;
  const aboutStatsSetting = settings.find(s => s.key === "about_stats");
  if (aboutStatsSetting?.value) {
    try {
      statsData = { ...defaultStats, ...JSON.parse(aboutStatsSetting.value) };
    } catch (e) {
      console.error("Failed to parse about_stats", e);
    }
  }

  const getLabelByLanguage = (num: 1 | 2 | 3): string => {
    const langKey = language === "pl" ? "Pl" : language === "es" ? "Es" : language === "pt" ? "Pt" : "En";
    return statsData[`stat${num}Label${langKey}` as keyof AboutStats];
  };

  const stats = [
    { icon: MapPin, label: getLabelByLanguage(1), value: statsData.stat1Value },
    { icon: Award, label: getLabelByLanguage(2), value: statsData.stat2Value },
    { icon: Users, label: getLabelByLanguage(3), value: statsData.stat3Value },
  ];

  const renderImage = (index: number) => {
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
              {aboutTitle}
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-white/90 mb-6 sm:mb-8" data-testid="text-about-description">
              {aboutDescription}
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
                {renderImage(0)}
              </div>
              <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden">
                {renderImage(1)}
              </div>
            </div>
            <div className="space-y-4 pt-8">
              <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden">
                {renderImage(2)}
              </div>
              <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                {renderImage(3)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
