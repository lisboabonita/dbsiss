import { Award, Users, MapPin } from "lucide-react";

export default function AboutSection() {
  const stats = [
    { icon: MapPin, label: "100+ Tours", value: "100+" },
    { icon: Award, label: "5-Star Rated", value: "5.0" },
    { icon: Users, label: "Expert Guides", value: "15+" },
  ];

  return (
    <section className="py-16 lg:py-24" data-testid="section-about">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 
              className="font-serif text-3xl lg:text-4xl font-semibold mb-6 text-white"
              data-testid="text-about-heading"
            >
              Luxury, adventure, and unique moments tailored to you
            </h2>
            <p className="text-lg leading-relaxed text-white/90 mb-8" data-testid="text-about-description">
              At Deluxe Tours, we believe that travel should be more than just sightseeing. 
              Our carefully curated experiences combine authentic local culture, breathtaking 
              scenery, and premium service to create unforgettable memories. Whether you're 
              exploring historic palaces, savoring world-class wines, or discovering hidden 
              coastal gems, our expert guides ensure every moment exceeds your expectations.
            </p>
            
            <div className="grid grid-cols-3 gap-6">
              {stats.map((stat, index) => (
                <div 
                  key={index} 
                  className="text-center p-4 rounded-lg bg-white/5 backdrop-blur-sm"
                  data-testid={`stat-${index}`}
                >
                  <stat.icon className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <div className="text-2xl font-bold mb-1 text-white" data-testid={`stat-value-${index}`}>
                    {stat.value}
                  </div>
                  <div className="text-sm text-white/70" data-testid={`stat-label-${index}`}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5" />
              </div>
              <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/5" />
              </div>
            </div>
            <div className="space-y-4 pt-8">
              <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-primary/15 to-primary/5" />
              </div>
              <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}