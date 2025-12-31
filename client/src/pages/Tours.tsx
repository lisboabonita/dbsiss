import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, ImagePlus, Clock, Euro, MapPin, ChevronLeft, ChevronRight, Calendar, Users, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/LanguageContext";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import type { Tour, TourPoint, TourDate } from "@shared/schema";

const CATEGORY_OPTIONS = [
  { code: "group", name: "Group Tours", namePl: "Wycieczki grupowe", nameEs: "Tours en grupo", namePt: "Passeios em grupo" },
  { code: "private", name: "Private Tours", namePl: "Wycieczki prywatne", nameEs: "Tours privados", namePt: "Passeios privados" },
  { code: "other", name: "Other Tours", namePl: "Inne wycieczki", nameEs: "Otros tours", namePt: "Outros passeios" },
];
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface TourWithPoints extends Tour {
  points?: TourPoint[];
}

function TourMap({ points, language }: { points: TourPoint[]; language: string }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || points.length === 0) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
    }

    const map = L.map(mapRef.current);
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const markers: L.Marker[] = [];
    const meetingIcon = L.divIcon({
      html: `<div style="background: #215BCC; color: white; padding: 6px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; white-space: nowrap; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">📍 ${language === 'pl' ? 'Start' : 'Start'}</div>`,
      className: 'custom-marker',
      iconSize: [80, 30],
      iconAnchor: [40, 30]
    });

    const stopIcon = (index: number) => L.divIcon({
      html: `<div style="background: #f97316; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: bold; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">${index}</div>`,
      className: 'custom-marker',
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    let stopIndex = 1;
    points.forEach(point => {
      const icon = point.isMeetingPoint ? meetingIcon : stopIcon(stopIndex++);
      const marker = L.marker([point.latitude, point.longitude], { icon }).addTo(map);
      const name = language === 'pl' && point.namePl ? point.namePl : point.name;
      marker.bindPopup(`<strong>${point.isMeetingPoint ? (language === 'pl' ? 'Punkt spotkania' : 'Meeting point') : name}</strong><br/>${name}`);
      markers.push(marker);
    });

    if (markers.length > 0) {
      const group = L.featureGroup(markers);
      map.fitBounds(group.getBounds().pad(0.2));
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [points, language]);

  if (points.length === 0) return null;

  return <div ref={mapRef} className="w-full h-full rounded-lg" data-testid="map-tour-points" />;
}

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

function BookingSection({ tourId, tourTitle }: { tourId: number; tourTitle: string }) {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<TourDate | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    partySize: 1,
    notes: "",
  });
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const { data: tourDates = [], isLoading } = useQuery<TourDate[]>({
    queryKey: ["/api/tours", tourId, "dates"],
    queryFn: async () => {
      const res = await fetch(`/api/tours/${tourId}/dates`);
      return res.json();
    },
  });

  const createBookingMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tourId,
          tourDateId: selectedDate?.id || null,
          ...formData,
          language,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      setBookingSuccess(true);
      toast({ title: t.booking.form.success });
    },
    onError: () => {
      toast({ title: t.booking.form.error, variant: "destructive" });
    },
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: "long", 
      year: "numeric", 
      month: "long", 
      day: "numeric" 
    };
    const locale = language === "pl" ? "pl-PL" : language === "es" ? "es-ES" : language === "pt" ? "pt-PT" : "en-US";
    return date.toLocaleDateString(locale, options);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tourDates.length > 0 && !selectedDate) {
      const errorMsg = language === "pl" ? "Proszę wybrać datę" :
        language === "es" ? "Por favor seleccione una fecha" :
        language === "pt" ? "Por favor selecione uma data" : "Please select a date";
      toast({ title: errorMsg, variant: "destructive" });
      return;
    }
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      const errorMsg = language === "pl" ? "Proszę wypełnić wszystkie wymagane pola" :
        language === "es" ? "Por favor complete todos los campos requeridos" :
        language === "pt" ? "Por favor preencha todos os campos obrigatórios" : "Please fill in all required fields";
      toast({ title: errorMsg, variant: "destructive" });
      return;
    }
    if (selectedDate) {
      const spotsLeft = (selectedDate.capacity || 20) - (selectedDate.bookedCount || 0);
      if (formData.partySize > spotsLeft) {
        const errorMsg = language === "pl" ? `Dostępne tylko ${spotsLeft} miejsc` :
          language === "es" ? `Solo ${spotsLeft} plazas disponibles` :
          language === "pt" ? `Apenas ${spotsLeft} lugares disponíveis` : `Only ${spotsLeft} spots available`;
        toast({ title: errorMsg, variant: "destructive" });
        return;
      }
    }
    createBookingMutation.mutate();
  };

  if (bookingSuccess) {
    return (
      <div className="p-8 rounded-xl bg-green-500/10 border border-green-500/30 text-center">
        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-green-400" />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">{t.booking.form.success}</h3>
        <p className="text-white/70">{tourTitle}</p>
        {selectedDate && <p className="text-primary mt-2">{formatDate(selectedDate.availableDate)}</p>}
      </div>
    );
  }

  return (
    <div className="p-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
      <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
        <Calendar className="w-5 h-5 text-primary" />
        {t.booking.form.title}
      </h3>

      {tourDates.length > 0 && (
        <div className="mb-6">
          <Label className="text-white/80 mb-3 block">{t.booking.selectDate}</Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {isLoading ? (
              <div className="col-span-2 text-center py-4">
                <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
              </div>
            ) : (
              tourDates.map((td) => {
                const spotsLeft = (td.capacity || 20) - (td.bookedCount || 0);
                if (spotsLeft <= 0) return null;
                return (
                  <button
                    key={td.id}
                    type="button"
                    onClick={() => setSelectedDate(td)}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      selectedDate?.id === td.id
                        ? "bg-primary/20 border-primary"
                        : "bg-white/5 border-white/20 hover:bg-white/10"
                    }`}
                    data-testid={`select-date-${td.id}`}
                  >
                    <span className="text-white font-medium text-sm">{formatDate(td.availableDate)}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <Users className="w-3 h-3 text-white/50" />
                      <span className={`text-xs ${spotsLeft > 5 ? "text-green-400" : "text-yellow-400"}`}>
                        {spotsLeft} {t.booking.availableSpots}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-white/80">{t.booking.form.firstName} *</Label>
            <Input
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              className="bg-white/10 border-white/20 text-white"
              required
              data-testid="input-booking-firstname"
            />
          </div>
          <div>
            <Label className="text-white/80">{t.booking.form.lastName} *</Label>
            <Input
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              className="bg-white/10 border-white/20 text-white"
              required
              data-testid="input-booking-lastname"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-white/80">{t.booking.form.email} *</Label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="bg-white/10 border-white/20 text-white"
              required
              data-testid="input-booking-email"
            />
          </div>
          <div>
            <Label className="text-white/80">{t.booking.form.phone} *</Label>
            <Input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="bg-white/10 border-white/20 text-white"
              required
              data-testid="input-booking-phone"
            />
          </div>
        </div>

        <div>
          <Label className="text-white/80">{t.booking.form.partySize}</Label>
          <Input
            type="number"
            min={1}
            max={selectedDate ? (selectedDate.capacity || 20) - (selectedDate.bookedCount || 0) : 20}
            value={formData.partySize}
            onChange={(e) => setFormData({ ...formData, partySize: parseInt(e.target.value) || 1 })}
            className="bg-white/10 border-white/20 text-white w-24"
            data-testid="input-booking-partysize"
          />
        </div>

        <div>
          <Label className="text-white/80">{t.booking.form.notes}</Label>
          <Textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="bg-white/10 border-white/20 text-white min-h-[80px]"
            data-testid="input-booking-notes"
          />
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full py-6 text-lg"
          disabled={createBookingMutation.isPending}
          data-testid="button-submit-booking"
        >
          {createBookingMutation.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
          ) : null}
          {t.booking.form.submit}
        </Button>
      </form>
    </div>
  );
}

export default function Tours() {
  const { t, language } = useLanguage();
  const [selectedTour, setSelectedTour] = useState<TourWithPoints | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("group");

  useEffect(() => {
    if (selectedTour) {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageType: "tour", tourId: selectedTour.id })
      }).catch(() => {});
    }
  }, [selectedTour]);

  const { data: allTours = [], isLoading } = useQuery<Tour[]>({
    queryKey: ["/api/tours"],
  });

  const languageTours = allTours.filter(t => t.primaryLanguage === language);
  const tours = languageTours.filter(t => t.category === selectedCategory);
  
  const getCategoryName = (cat: typeof CATEGORY_OPTIONS[0]) => {
    if (language === "pl") return cat.namePl;
    if (language === "es") return cat.nameEs;
    if (language === "pt") return cat.namePt;
    return cat.name;
  };
  
  const getCategoryCount = (categoryCode: string) => {
    return languageTours.filter(t => t.category === categoryCode).length;
  };

  const handleTourClick = async (tour: Tour) => {
    try {
      const res = await fetch(`/api/tours/${tour.id}`);
      const tourWithPoints = await res.json();
      setSelectedTour(tourWithPoints);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSelectedTour(tour);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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

          {!selectedTour && (
            <div className="mb-8">
              <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
                <div className="overflow-x-auto pb-2 -mb-2 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
                  <TabsList className="bg-white/5 border border-white/10 p-1 inline-flex min-w-full sm:w-full sm:justify-center gap-2">
                    {CATEGORY_OPTIONS.map((cat) => (
                      <TabsTrigger
                        key={cat.code}
                        value={cat.code}
                        className="flex-shrink-0 whitespace-nowrap data-[state=active]:bg-primary data-[state=active]:text-white text-white/70 py-3 px-4 sm:px-6 sm:flex-1"
                        data-testid={`tab-category-${cat.code}`}
                      >
                        {getCategoryName(cat)}
                        <span className="ml-2 text-xs opacity-60">({getCategoryCount(cat.code)})</span>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
              </Tabs>
            </div>
          )}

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

              {(selectedTour.points && selectedTour.points.length > 0) && (
                <div className="p-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="w-5 h-5 text-primary" />
                    <p className="text-white/70 text-sm uppercase tracking-wider">
                      {language === 'pl' ? 'Trasa wycieczki' : 'Tour Route'}
                    </p>
                    <span className="text-white/50 text-sm ml-2">
                      ({selectedTour.points.length} {language === 'pl' ? 'punktów' : 'stops'})
                    </span>
                  </div>
                  <div className="aspect-video rounded-lg overflow-hidden">
                    <TourMap points={selectedTour.points} language={language} />
                  </div>
                  <div className="mt-4 space-y-2">
                    {selectedTour.points.map((point, idx) => {
                      const name = language === 'pl' && point.namePl ? point.namePl : point.name;
                      return (
                        <div key={point.id || idx} className="flex items-center gap-3 text-sm">
                          {point.isMeetingPoint ? (
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-white text-xs">📍</span>
                          ) : (
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-bold">
                              {selectedTour.points!.filter((p, i) => i < idx && !p.isMeetingPoint).length + 1}
                            </span>
                          )}
                          <span className="text-white/80">
                            {point.isMeetingPoint ? (language === 'pl' ? 'Punkt spotkania: ' : 'Meeting point: ') : ''}
                            {name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {selectedTour.points[0] && (
                    <a
                      href={`https://www.google.com/maps?q=${selectedTour.points[0].latitude},${selectedTour.points[0].longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-3 text-primary hover:text-primary/80 transition-colors text-sm"
                      data-testid="link-google-maps"
                    >
                      <MapPin className="w-4 h-4" />
                      {language === 'pl' ? 'Otwórz w Google Maps' : 'Open in Google Maps'}
                    </a>
                  )}
                </div>
              )}

              <BookingSection tourId={selectedTour.id} tourTitle={getTitle(selectedTour)} />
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
