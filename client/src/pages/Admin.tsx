import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Plus, Pencil, Trash2, Upload, X, LogOut, Lock, 
  Image as ImageIcon, Euro, Clock, BarChart3, Settings,
  MapPin, Menu, ChevronRight, Eye, Globe, Phone, Mail, Search,
  Calendar as CalendarIcon, ClipboardList, Users, Check, XCircle, Star
} from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import type { Tour, SiteSetting, HomepageMedia, VisitMetric, TourPoint, TourDate, Booking, Review, NewsletterSubscriber } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    name?: string;
    city?: string;
    country?: string;
    street?: string;
    housenumber?: string;
    state?: string;
  };
}

function LocationSearch({ onSelect, placeholder }: { 
  onSelect: (name: string, lat: number, lng: number) => void;
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PhotonFeature[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchLocation = async (q: string) => {
    if (q.length < 3) {
      setResults([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.features || []);
      setIsOpen(true);
    } catch (e) {
      console.error("Geocoding error:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => searchLocation(value), 300);
  };

  const formatResult = (f: PhotonFeature) => {
    const p = f.properties;
    const parts = [p.name, p.street, p.city, p.country].filter(Boolean);
    return parts.join(", ");
  };

  const handleSelect = (f: PhotonFeature) => {
    const [lng, lat] = f.geometry.coordinates;
    const name = formatResult(f);
    onSelect(name, lat, lng);
    setQuery("");
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
        <Input
          placeholder={placeholder || "Szukaj miejsca..."}
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          className="bg-white/10 border-white/20 text-white text-sm pl-8"
          data-testid="input-location-search"
        />
        {isLoading && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        )}
      </div>
      {isOpen && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-slate-800 border border-white/20 rounded-lg shadow-xl overflow-hidden">
          {results.map((f, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSelect(f)}
              className="w-full px-3 py-2 text-left text-sm text-white/80 hover:bg-white/10 flex items-center gap-2"
              data-testid={`location-result-${i}`}
            >
              <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="truncate">{formatResult(f)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type AdminSection = "homepage" | "tours" | "calendar" | "reservations" | "reviews" | "newsletter" | "analytics" | "media" | "content";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [activeSection, setActiveSection] = useState<AdminSection>("homepage");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const savedToken = localStorage.getItem("adminToken");
    if (savedToken) {
      setToken(savedToken);
      setIsAuthenticated(true);
    }
  }, []);

  const loginMutation = useMutation({
    mutationFn: async (pwd: string) => {
      const res = await apiRequest("POST", "/api/admin/login", { password: pwd });
      return res.json();
    },
    onSuccess: (data) => {
      setToken(data.token);
      setIsAuthenticated(true);
      localStorage.setItem("adminToken", data.token);
      toast({ title: "Zalogowano pomyślnie" });
    },
    onError: () => {
      toast({ title: "Błędne hasło", variant: "destructive" });
    },
  });

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setToken("");
    setIsAuthenticated(false);
    toast({ title: "Wylogowano" });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-slate-900 to-black flex items-center justify-center px-4">
        <Card className="w-full max-w-md p-8 bg-white/10 backdrop-blur-lg border-white/20">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <h1 className="font-serif text-3xl text-white mb-2">Panel Admina</h1>
            <p className="text-white/60">Lisboa Bonita Tours</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loginMutation.mutate(password);
            }}
            className="space-y-4"
          >
            <div>
              <Label className="text-white/80">Hasło</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white/10 border-white/20 text-white"
                placeholder="Wprowadź hasło"
                data-testid="input-admin-password"
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={loginMutation.isPending}
              data-testid="button-admin-login"
            >
              {loginMutation.isPending ? "Logowanie..." : "Zaloguj"}
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  const menuItems = [
    { id: "homepage" as AdminSection, label: "Strona główna", icon: Eye },
    { id: "tours" as AdminSection, label: "Wycieczki", icon: MapPin },
    { id: "calendar" as AdminSection, label: "Kalendarz", icon: CalendarIcon },
    { id: "reservations" as AdminSection, label: "Rezerwacje", icon: ClipboardList },
    { id: "reviews" as AdminSection, label: "Opinie", icon: Star },
    { id: "newsletter" as AdminSection, label: "Newsletter", icon: Mail },
    { id: "analytics" as AdminSection, label: "Statystyki", icon: BarChart3 },
    { id: "media" as AdminSection, label: "Zdjęcia", icon: ImageIcon },
    { id: "content" as AdminSection, label: "Treści", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-slate-900 to-black flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} transition-all duration-300 bg-black/50 backdrop-blur-lg border-r border-white/10 flex flex-col`}>
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          {sidebarOpen && <h1 className="font-serif text-xl text-white">Admin</h1>}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-white/70 hover:text-white"
          >
            <Menu className="w-5 h-5" />
          </Button>
        </div>
        
        <nav className="flex-1 p-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg mb-1 transition-colors ${
                activeSection === item.id 
                  ? 'bg-primary/20 text-primary' 
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
              data-testid={`nav-${item.id}`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && (
                <>
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronRight className={`w-4 h-4 transition-transform ${activeSection === item.id ? 'rotate-90' : ''}`} />
                </>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <Button
            variant="ghost"
            size={sidebarOpen ? "default" : "icon"}
            onClick={handleLogout}
            className="w-full text-white/70 hover:text-white"
            data-testid="button-logout"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="ml-2">Wyloguj</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-40 backdrop-blur-lg bg-black/50 border-b border-white/10 px-6 py-4">
          <h2 className="font-serif text-2xl text-white">
            {menuItems.find(m => m.id === activeSection)?.label}
          </h2>
        </header>

        <div className="p-6">
          {activeSection === "homepage" && <HomepageSection token={token} />}
          {activeSection === "tours" && <ToursSection token={token} />}
          {activeSection === "calendar" && <CalendarSection token={token} />}
          {activeSection === "reservations" && <ReservationsSection token={token} />}
          {activeSection === "reviews" && <ReviewsAdminSection token={token} />}
          {activeSection === "newsletter" && <NewsletterSection token={token} />}
          {activeSection === "analytics" && <AnalyticsSection token={token} />}
          {activeSection === "media" && <MediaSection token={token} />}
          {activeSection === "content" && <ContentSection token={token} />}
        </div>
      </main>
    </div>
  );
}

// Tours Section Component
interface PointFormData {
  name: string;
  namePl: string;
  latitude: string;
  longitude: string;
  isMeetingPoint: boolean;
}

const LANGUAGE_OPTIONS = [
  { code: "pl", name: "Polski", flag: "🇵🇱" },
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "pt", name: "Português", flag: "🇵🇹" },
];

const CATEGORY_OPTIONS = [
  { code: "group", name: "Group Tours", namePl: "Wycieczki grupowe", nameEs: "Tours en grupo", namePt: "Passeios em grupo" },
  { code: "private", name: "Private Tours", namePl: "Wycieczki prywatne", nameEs: "Tours privados", namePt: "Passeios privados" },
  { code: "other", name: "Other Tours", namePl: "Inne wycieczki", nameEs: "Otros tours", namePt: "Outros passeios" },
];

function ToursSection({ token }: { token: string }) {
  const { toast } = useToast();
  const [editingTour, setEditingTour] = useState<Tour | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("pl");
  const [pointsOpen, setPointsOpen] = useState(true);
  const [datesOpen, setDatesOpen] = useState(false);
  const [tourDates, setTourDates] = useState<{date: string; capacity: number}[]>([]);
  const [points, setPoints] = useState<PointFormData[]>([
    { name: "", namePl: "", latitude: "", longitude: "", isMeetingPoint: true }
  ]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: 0,
    originalPrice: 0,
    duration: "",
    category: "group",
    images: [] as string[],
    rating: 5,
    onSale: false,
    featured: false,
    latitude: null as number | null,
    longitude: null as number | null,
    locationName: "",
    primaryLanguage: "pl",
  });

  const { data: tours = [], isLoading } = useQuery<Tour[]>({
    queryKey: ["/api/tours"],
  });

  const toursByLanguage = LANGUAGE_OPTIONS.reduce((acc, lang) => {
    acc[lang.code] = tours.filter(t => t.primaryLanguage === lang.code);
    return acc;
  }, {} as Record<string, Tour[]>);

  const savePoints = async (tourId: number) => {
    const validPoints = points.filter(p => p.name && p.latitude && p.longitude);
    if (validPoints.length > 0) {
      await fetch(`/api/admin/tours/${tourId}/points`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          points: validPoints.map(p => ({
            name: p.name,
            namePl: p.namePl || null,
            latitude: parseFloat(p.latitude),
            longitude: parseFloat(p.longitude),
            isMeetingPoint: p.isMeetingPoint,
          }))
        }),
      });
    }
  };

  const createTourMutation = useMutation({
    mutationFn: async (tour: typeof formData) => {
      const res = await fetch("/api/admin/tours", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(tour),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: async (newTour: Tour) => {
      await savePoints(newTour.id);
      await saveTourDates(newTour.id);
      queryClient.invalidateQueries({ queryKey: ["/api/tours"] });
      resetForm();
      toast({ title: "Wycieczka utworzona" });
    },
    onError: () => toast({ title: "Błąd", variant: "destructive" }),
  });

  const updateTourMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
      const res = await fetch(`/api/admin/tours/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed");
      return { id, ...(await res.json()) };
    },
    onSuccess: async (result: Tour) => {
      await savePoints(result.id);
      queryClient.invalidateQueries({ queryKey: ["/api/tours"] });
      resetForm();
      toast({ title: "Zaktualizowano" });
    },
    onError: () => toast({ title: "Błąd", variant: "destructive" }),
  });

  const deleteTourMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/tours/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tours"] });
      toast({ title: "Usunięto" });
    },
    onError: () => toast({ title: "Błąd", variant: "destructive" }),
  });

  const sendNewsletterMutation = useMutation({
    mutationFn: async (tourId: number) => {
      const res = await fetch("/api/admin/newsletter/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ tourId }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: (data: { sent: number; failed: number; message: string }) => {
      toast({ 
        title: "Newsletter wysłany", 
        description: `Wysłano do ${data.sent} subskrybentów${data.failed > 0 ? `, ${data.failed} błędów` : ''}`
      });
    },
    onError: () => toast({ title: "Błąd wysyłania newslettera", variant: "destructive" }),
  });

  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formDataUpload = new FormData();
      formDataUpload.append("image", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formDataUpload,
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: (data) => {
      setFormData((prev) => ({ ...prev, images: [...prev.images, data.url] }));
      toast({ title: "Zdjęcie dodane" });
    },
    onError: () => toast({ title: "Błąd przesyłania", variant: "destructive" }),
  });

  const saveTourDates = async (tourId: number) => {
    for (const td of tourDates) {
      if (td.date) {
        await fetch("/api/admin/tour-dates", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ tourId, availableDate: td.date, capacity: td.capacity || 20 }),
        });
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: "", description: "",
      price: 0, originalPrice: 0, duration: "", category: "group",
      images: [], rating: 5, onSale: false, featured: false,
      latitude: null, longitude: null, locationName: "",
      primaryLanguage: selectedLanguage,
    });
    setPoints([{ name: "", namePl: "", latitude: "", longitude: "", isMeetingPoint: true }]);
    setTourDates([]);
    setEditingTour(null);
    setIsCreating(false);
  };

  const startCreatingTour = (lang: string) => {
    setSelectedLanguage(lang);
    setFormData(prev => ({ ...prev, primaryLanguage: lang }));
    setTourDates([]);
    setIsCreating(true);
  };

  const handleEdit = async (tour: Tour) => {
    setEditingTour(tour);
    setIsCreating(true);
    setSelectedLanguage(tour.primaryLanguage || "en");
    setFormData({
      title: tour.title,
      description: tour.description,
      price: tour.price,
      originalPrice: tour.originalPrice || 0,
      duration: tour.duration || "",
      category: tour.category,
      images: tour.images || [],
      rating: tour.rating || 5,
      onSale: tour.onSale || false,
      featured: tour.featured || false,
      latitude: tour.latitude || null,
      longitude: tour.longitude || null,
      locationName: tour.locationName || "",
      primaryLanguage: tour.primaryLanguage || "pl",
    });
    
    try {
      const res = await fetch(`/api/tours/${tour.id}`);
      const data = await res.json();
      if (data.points && data.points.length > 0) {
        setPoints(data.points.map((p: TourPoint) => ({
          name: p.name,
          namePl: p.namePl || "",
          latitude: String(p.latitude),
          longitude: String(p.longitude),
          isMeetingPoint: p.isMeetingPoint || false,
        })));
      } else {
        setPoints([{ name: "", namePl: "", latitude: "", longitude: "", isMeetingPoint: true }]);
      }
      
      const datesRes = await fetch(`/api/tour-dates/${tour.id}`);
      const datesData = await datesRes.json();
      if (datesData && datesData.length > 0) {
        setTourDates(datesData.map((d: TourDate) => ({
          date: d.availableDate,
          capacity: d.capacity || 20,
        })));
      } else {
        setTourDates([]);
      }
    } catch {
      setPoints([{ name: "", namePl: "", latitude: "", longitude: "", isMeetingPoint: true }]);
      setTourDates([]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTour) {
      updateTourMutation.mutate({ id: editingTour.id, data: formData });
    } else {
      createTourMutation.mutate(formData);
    }
  };

  const removeImage = async (index: number) => {
    const imageUrl = formData.images[index];
    if (imageUrl && imageUrl.startsWith("/attached_assets/uploads/")) {
      try {
        await fetch("/api/admin/images", {
          method: "DELETE",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ url: imageUrl }),
        });
      } catch (error) {
        console.error("Failed to delete image:", error);
      }
    }
    setFormData((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  if (isCreating) {
    return (
      <Card className="p-6 bg-white/10 backdrop-blur-lg border-white/20">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif text-xl text-white">
            {editingTour ? "Edytuj wycieczkę" : "Nowa wycieczka"}
          </h3>
          <Button variant="ghost" size="icon" onClick={resetForm} className="text-white/70">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label className="text-white/80">Tytuł</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="bg-white/10 border-white/20 text-white" required data-testid="input-tour-title" />
              </div>
              <div>
                <Label className="text-white/80">Opis</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="bg-white/10 border-white/20 text-white min-h-[120px]" required data-testid="input-tour-description" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-white/80 flex items-center gap-2"><Euro className="w-4 h-4" /> Cena</Label>
                  <Input type="number" value={formData.price || ""} placeholder="0"
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    className="bg-white/10 border-white/20 text-white" required data-testid="input-tour-price" />
                </div>
                <div>
                  <Label className="text-white/80">Stara cena</Label>
                  <Input type="number" value={formData.originalPrice || ""} placeholder="0"
                    onChange={(e) => setFormData({ ...formData, originalPrice: parseFloat(e.target.value) || 0 })}
                    className="bg-white/10 border-white/20 text-white" data-testid="input-tour-original-price" />
                </div>
              </div>

              <div>
                <Label className="text-white/80 flex items-center gap-2"><Clock className="w-4 h-4" /> Czas trwania (liczba godzin)</Label>
                <Input value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  className="bg-white/10 border-white/20 text-white" placeholder="np. 8" data-testid="input-tour-duration" />
              </div>

              <div>
                <Label className="text-white/80 flex items-center gap-2"><Globe className="w-4 h-4" /> Język wycieczki</Label>
                <Select
                  value={formData.primaryLanguage}
                  onValueChange={(v) => setFormData({ ...formData, primaryLanguage: v })}
                >
                  <SelectTrigger className="bg-white/10 border-white/20 text-white" data-testid="select-tour-language">
                    <SelectValue placeholder="Wybierz język" />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.flag} {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-white/80 flex items-center gap-2"><Users className="w-4 h-4" /> Kategoria wycieczki</Label>
                <Select
                  value={formData.category}
                  onValueChange={(v) => setFormData({ ...formData, category: v })}
                >
                  <SelectTrigger className="bg-white/10 border-white/20 text-white" data-testid="select-tour-category">
                    <SelectValue placeholder="Wybierz kategorię" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORY_OPTIONS.map((cat) => (
                      <SelectItem key={cat.code} value={cat.code}>
                        {cat.namePl}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-white/80 flex items-center gap-2"><MapPin className="w-4 h-4" /> Lokalizacja</Label>
                <Input value={formData.locationName} onChange={(e) => setFormData({ ...formData, locationName: e.target.value })}
                  className="bg-white/10 border-white/20 text-white" placeholder="np. Sintra, Lizbona" data-testid="input-tour-location" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-white/80 text-xs">Szerokość geo.</Label>
                  <Input type="number" step="0.0001" value={formData.latitude || ""} placeholder="38.7167"
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value ? parseFloat(e.target.value) : null })}
                    className="bg-white/10 border-white/20 text-white text-sm" data-testid="input-tour-lat" />
                </div>
                <div>
                  <Label className="text-white/80 text-xs">Długość geo.</Label>
                  <Input type="number" step="0.0001" value={formData.longitude || ""} placeholder="-9.1333"
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value ? parseFloat(e.target.value) : null })}
                    className="bg-white/10 border-white/20 text-white text-sm" data-testid="input-tour-lng" />
                </div>
              </div>

              <Collapsible open={pointsOpen} onOpenChange={setPointsOpen} className="border border-white/20 rounded-lg p-3">
                <CollapsibleTrigger className="flex items-center justify-between w-full text-white/80 hover:text-white">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span className="font-medium">PUNKTY TRASY ({points.length})</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 transition-transform ${pointsOpen ? "rotate-90" : ""}`} />
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3 space-y-3">
                  {points.map((point, idx) => (
                    <div key={idx} className="bg-white/5 rounded-lg p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-white/60 text-sm">
                          {point.isMeetingPoint ? "📍 Punkt spotkania" : `Punkt ${idx + 1}`}
                        </span>
                        {!point.isMeetingPoint && (
                          <button type="button" onClick={() => {
                            const newPoints = points.filter((_, i) => i !== idx);
                            setPoints(newPoints);
                          }} className="text-red-400 hover:text-red-300">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <LocationSearch
                        placeholder="🔍 Szukaj miejsca (wpisz min. 3 znaki)..."
                        onSelect={(name, lat, lng) => {
                          const newPoints = [...points];
                          newPoints[idx].name = name;
                          newPoints[idx].namePl = name;
                          newPoints[idx].latitude = lat.toString();
                          newPoints[idx].longitude = lng.toString();
                          setPoints(newPoints);
                        }}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <Input 
                          placeholder="Nazwa (EN)" 
                          value={point.name}
                          onChange={(e) => {
                            const newPoints = [...points];
                            newPoints[idx].name = e.target.value;
                            setPoints(newPoints);
                          }}
                          className="bg-white/10 border-white/20 text-white text-sm"
                          data-testid={`input-point-name-${idx}`}
                        />
                        <Input 
                          placeholder="Nazwa (PL)" 
                          value={point.namePl}
                          onChange={(e) => {
                            const newPoints = [...points];
                            newPoints[idx].namePl = e.target.value;
                            setPoints(newPoints);
                          }}
                          className="bg-white/10 border-white/20 text-white text-sm"
                          data-testid={`input-point-name-pl-${idx}`}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Input 
                          type="number" 
                          step="0.0001"
                          placeholder="Szerokość (lat)" 
                          value={point.latitude}
                          onChange={(e) => {
                            const newPoints = [...points];
                            newPoints[idx].latitude = e.target.value;
                            setPoints(newPoints);
                          }}
                          className="bg-white/10 border-white/20 text-white text-sm"
                          data-testid={`input-point-lat-${idx}`}
                        />
                        <Input 
                          type="number" 
                          step="0.0001"
                          placeholder="Długość (lng)" 
                          value={point.longitude}
                          onChange={(e) => {
                            const newPoints = [...points];
                            newPoints[idx].longitude = e.target.value;
                            setPoints(newPoints);
                          }}
                          className="bg-white/10 border-white/20 text-white text-sm"
                          data-testid={`input-point-lng-${idx}`}
                        />
                      </div>
                    </div>
                  ))}
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    className="w-full border-dashed border-white/30 text-white/70 hover:text-white hover:bg-white/10"
                    onClick={() => setPoints([...points, { name: "", namePl: "", latitude: "", longitude: "", isMeetingPoint: false }])}
                    data-testid="button-add-point"
                  >
                    <Plus className="w-4 h-4 mr-2" /> Dodaj punkt
                  </Button>
                </CollapsibleContent>
              </Collapsible>

              <Collapsible open={datesOpen} onOpenChange={setDatesOpen} className="border border-white/20 rounded-lg p-3">
                <CollapsibleTrigger className="flex items-center justify-between w-full text-white/80 hover:text-white">
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4" />
                    <span className="font-medium">KALENDARZ DOSTĘPNOŚCI ({tourDates.length} dni)</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 transition-transform ${datesOpen ? "rotate-90" : ""}`} />
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3 space-y-4">
                  <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-white/60 text-xs mb-2 text-center">Kliknij na dni aby włączyć/wyłączyć</p>
                    <Calendar
                      mode="multiple"
                      selected={tourDates.map(td => {
                        const [year, month, day] = td.date.split("-").map(Number);
                        return new Date(year, month - 1, day);
                      })}
                      onSelect={(dates) => {
                        if (!dates) {
                          setTourDates([]);
                          return;
                        }
                        const newDates = dates.map(d => {
                          const year = d.getFullYear();
                          const month = String(d.getMonth() + 1).padStart(2, "0");
                          const day = String(d.getDate()).padStart(2, "0");
                          const dateStr = `${year}-${month}-${day}`;
                          const existing = tourDates.find(td => td.date === dateStr);
                          return { date: dateStr, capacity: existing?.capacity || 20 };
                        });
                        newDates.sort((a, b) => a.date.localeCompare(b.date));
                        setTourDates(newDates);
                      }}
                      className="rounded-md border-0 bg-transparent text-white mx-auto"
                      classNames={{
                        months: "flex flex-col",
                        month: "space-y-2",
                        caption: "flex justify-center pt-1 relative items-center text-white",
                        caption_label: "text-sm font-medium text-white",
                        nav: "space-x-1 flex items-center",
                        nav_button: "h-7 w-7 bg-white/10 border border-white/20 rounded hover:bg-white/20 inline-flex items-center justify-center text-white",
                        nav_button_previous: "absolute left-1",
                        nav_button_next: "absolute right-1",
                        table: "w-full border-collapse",
                        head_row: "flex",
                        head_cell: "text-white/50 rounded-md w-8 font-normal text-[0.7rem]",
                        row: "flex w-full mt-1",
                        cell: "h-8 w-8 text-center text-sm p-0 relative",
                        day: "h-8 w-8 p-0 font-normal rounded hover:bg-white/20 text-white text-xs",
                        day_selected: "bg-primary text-white hover:bg-primary/80",
                        day_today: "bg-white/20 text-white",
                        day_outside: "text-white/30",
                        day_disabled: "text-white/20",
                      }}
                      disabled={{ before: new Date() }}
                      numberOfMonths={1}
                      data-testid="calendar-dates"
                    />
                    
                    <div className="mt-4 pt-3 border-t border-white/10">
                      <p className="text-white/60 text-xs mb-2">Lub dodaj zakres dat:</p>
                      <div className="flex flex-wrap items-end gap-2">
                        <div>
                          <Label className="text-white/60 text-xs">Od</Label>
                          <Input 
                            type="date" 
                            id="dateFrom"
                            className="bg-white/10 border-white/20 text-white w-32 h-8 text-sm"
                            data-testid="input-date-from"
                          />
                        </div>
                        <div>
                          <Label className="text-white/60 text-xs">Do</Label>
                          <Input 
                            type="date" 
                            id="dateTo"
                            className="bg-white/10 border-white/20 text-white w-32 h-8 text-sm"
                            data-testid="input-date-to"
                          />
                        </div>
                        <Button 
                          type="button"
                          size="sm"
                          className="h-8"
                          onClick={() => {
                            const fromEl = document.getElementById("dateFrom") as HTMLInputElement;
                            const toEl = document.getElementById("dateTo") as HTMLInputElement;
                            if (!fromEl?.value || !toEl?.value) return;
                            
                            const start = new Date(fromEl.value + "T00:00:00");
                            const end = new Date(toEl.value + "T00:00:00");
                            
                            const newDates: {date: string; capacity: number}[] = [];
                            const current = new Date(start);
                            while (current <= end) {
                              const year = current.getFullYear();
                              const month = String(current.getMonth() + 1).padStart(2, "0");
                              const day = String(current.getDate()).padStart(2, "0");
                              const dateStr = `${year}-${month}-${day}`;
                              if (!tourDates.find(td => td.date === dateStr)) {
                                newDates.push({ date: dateStr, capacity: 20 });
                              }
                              current.setDate(current.getDate() + 1);
                            }
                            
                            const merged = [...tourDates, ...newDates];
                            merged.sort((a, b) => a.date.localeCompare(b.date));
                            setTourDates(merged);
                            fromEl.value = "";
                            toEl.value = "";
                          }}
                          data-testid="button-add-date-range"
                        >
                          <Plus className="w-3 h-3 mr-1" /> Dodaj
                        </Button>
                      </div>
                    </div>
                    
                    {tourDates.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
                        <span className="text-white text-sm font-medium">{tourDates.length} dni wybranych</span>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-400 hover:text-red-300 h-6 text-xs"
                          onClick={() => setTourDates([])}
                        >
                          Wyczyść wszystko
                        </Button>
                      </div>
                    )}
                  </div>
                </CollapsibleContent>
              </Collapsible>

              <div className="flex items-center justify-between">
                <Label className="text-white/80">Promocja</Label>
                <Switch checked={formData.onSale} onCheckedChange={(v) => setFormData({ ...formData, onSale: v })} />
              </div>

              <div className="flex items-center justify-between">
                <Label className="text-white/80">Wyróżniona</Label>
                <Switch checked={formData.featured} onCheckedChange={(v) => setFormData({ ...formData, featured: v })} />
              </div>

              <div>
                <Label className="text-white/80 mb-2 block">Zdjęcia ({formData.images.length})</Label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {formData.images.map((img, i) => (
                    <div key={i} className="relative aspect-video rounded overflow-hidden group">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button type="button" onClick={() => removeImage(i)}
                          className="p-2 bg-red-500 rounded-full hover:bg-red-600 transition-colors">
                          <Trash2 className="w-4 h-4 text-white" />
                        </button>
                      </div>
                      {i === 0 && (
                        <span className="absolute bottom-1 left-1 px-2 py-0.5 bg-primary text-white text-xs rounded">Główne</span>
                      )}
                    </div>
                  ))}
                </div>
                <label className="flex items-center justify-center gap-2 p-6 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-primary/50 transition-colors">
                  <Upload className="w-6 h-6 text-white/60" />
                  <div className="text-center">
                    <span className="text-white/80 block">Dodaj zdjęcia</span>
                    <span className="text-white/40 text-sm">Możesz wybrać wiele plików naraz</span>
                  </div>
                  <input type="file" accept="image/*" multiple className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      files.forEach(file => uploadImageMutation.mutate(file));
                    }} />
                </label>
                {uploadImageMutation.isPending && (
                  <div className="mt-2 flex items-center gap-2 text-white/60">
                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    <span>Przesyłanie...</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={createTourMutation.isPending || updateTourMutation.isPending}>
              {editingTour ? "Zapisz zmiany" : "Dodaj wycieczkę"}
            </Button>
            <Button type="button" variant="outline" onClick={resetForm} className="text-white border-white/30">
              Anuluj
            </Button>
          </div>
        </form>
      </Card>
    );
  }

  const renderTourCard = (tour: Tour) => (
    <Card key={tour.id} className="overflow-hidden bg-white/10 border-white/20" data-testid={`card-tour-${tour.id}`}>
      <div className="aspect-video bg-white/5 relative">
        {tour.images?.length > 0 ? (
          <img src={tour.images[0]} alt={tour.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="w-12 h-12 text-white/20" />
          </div>
        )}
        {tour.onSale && <span className="absolute top-2 left-2 px-2 py-1 bg-red-500 text-white text-xs rounded">Promocja</span>}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-white mb-1">{tour.title}</h3>
        <p className="text-white/60 text-sm line-clamp-2 mb-3">{tour.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-primary font-bold">{tour.price}€</span>
          <div className="flex gap-1">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => confirm("Wysłać newsletter o tej wycieczce do wszystkich subskrybentów?") && sendNewsletterMutation.mutate(tour.id)}
              className="text-blue-400 hover:text-blue-300"
              disabled={sendNewsletterMutation.isPending}
              title="Wyślij newsletter"
            >
              <Mail className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => handleEdit(tour)} className="text-white/70 hover:text-white">
              <Pencil className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-300"
              onClick={() => confirm("Usunąć?") && deleteTourMutation.mutate(tour.id)}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : (
        <Accordion type="multiple" defaultValue={["lang-pl"]} className="space-y-4">
          {LANGUAGE_OPTIONS.map((lang) => (
            <AccordionItem 
              key={lang.code} 
              value={`lang-${lang.code}`}
              className="bg-white/10 border-white/20 rounded-lg overflow-hidden"
              data-testid={`accordion-language-${lang.code}`}
            >
              <AccordionTrigger className="px-4 py-3 hover:bg-white/5 text-white">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{lang.flag}</span>
                  <span className="font-semibold">{lang.name}</span>
                  <span className="text-white/50 text-sm">
                    ({toursByLanguage[lang.code]?.length || 0} wycieczek)
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="mb-4">
                  <Button 
                    size="sm" 
                    onClick={() => startCreatingTour(lang.code)}
                    data-testid={`button-add-tour-${lang.code}`}
                  >
                    <Plus className="w-4 h-4 mr-2" /> Dodaj wycieczkę ({lang.name})
                  </Button>
                </div>
                {toursByLanguage[lang.code]?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {toursByLanguage[lang.code].map(renderTourCard)}
                  </div>
                ) : (
                  <p className="text-white/50 text-sm py-4">Brak wycieczek w tym języku</p>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}

// Analytics Section Component
function AnalyticsSection({ token }: { token: string }) {
  const { data: metrics = [] } = useQuery<VisitMetric[]>({
    queryKey: ["/api/admin/analytics"],
    queryFn: async () => {
      const res = await fetch("/api/admin/analytics?days=90", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.json();
    },
  });

  const { data: tours = [] } = useQuery<Tour[]>({
    queryKey: ["/api/tours"],
  });

  const homeMetrics = metrics.filter(m => m.pageType === "home" || !m.pageType);
  const tourMetrics = metrics.filter(m => m.pageType === "tour");
  
  const totalHomeViews = homeMetrics.reduce((sum, m) => sum + (m.pageViews || 0), 0);
  const totalTourViews = tourMetrics.reduce((sum, m) => sum + (m.pageViews || 0), 0);
  const totalViews = totalHomeViews + totalTourViews;

  const tourViewsById = tourMetrics.reduce((acc, m) => {
    if (m.tourId) {
      acc[m.tourId] = (acc[m.tourId] || 0) + (m.pageViews || 0);
    }
    return acc;
  }, {} as Record<number, number>);

  const getTourName = (tourId: number) => {
    const tour = tours.find(t => t.id === tourId);
    return tour?.title || `Wycieczka #${tourId}`;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-white/10 border-white/20">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-full">
              <Eye className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-white/60 text-sm">Wszystkie odsłony</p>
              <p className="text-2xl font-bold text-white">{totalViews}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6 bg-white/10 border-white/20">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/20 rounded-full">
              <Globe className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-white/60 text-sm">Strona główna</p>
              <p className="text-2xl font-bold text-white">{totalHomeViews}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6 bg-white/10 border-white/20">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/20 rounded-full">
              <MapPin className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-white/60 text-sm">Wycieczki</p>
              <p className="text-2xl font-bold text-white">{totalTourViews}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6 bg-white/10 border-white/20">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/20 rounded-full">
              <Globe className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-white/60 text-sm">Średnio dziennie</p>
              <p className="text-2xl font-bold text-white">{metrics.length > 0 ? Math.round(totalViews / metrics.length) : 0}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6 bg-white/10 border-white/20">
        <h3 className="text-lg font-semibold text-white mb-4">Statystyki miesięczne</h3>
        {metrics.length === 0 ? (
          <p className="text-white/60 text-center py-8">Brak danych. Statystyki pojawią się po pierwszych odwiedzinach.</p>
        ) : (
          (() => {
            const monthlyData = metrics.reduce((acc, m) => {
              const month = m.visitDate?.substring(0, 7) || "unknown";
              if (!acc[month]) {
                acc[month] = { home: 0, tourViews: {} as Record<number, number> };
              }
              if (m.pageType === "tour" && m.tourId) {
                acc[month].tourViews[m.tourId] = (acc[month].tourViews[m.tourId] || 0) + (m.pageViews || 0);
              } else {
                acc[month].home += m.pageViews || 0;
              }
              return acc;
            }, {} as Record<string, { home: number; tourViews: Record<number, number> }>);

            const monthNames: Record<string, string> = {
              "01": "Styczeń", "02": "Luty", "03": "Marzec", "04": "Kwiecień",
              "05": "Maj", "06": "Czerwiec", "07": "Lipiec", "08": "Sierpień",
              "09": "Wrzesień", "10": "Październik", "11": "Listopad", "12": "Grudzień"
            };

            const sortedMonths = Object.entries(monthlyData).sort(([a], [b]) => b.localeCompare(a));

            return (
              <Accordion type="multiple" defaultValue={[sortedMonths[0]?.[0]]} className="space-y-2">
                {sortedMonths.map(([month, data]) => {
                  const [year, monthNum] = month.split("-");
                  const monthName = monthNames[monthNum] || monthNum;
                  const tourTotal = Object.values(data.tourViews).reduce((sum, v) => sum + v, 0);
                  const total = data.home + tourTotal;

                  return (
                    <AccordionItem key={month} value={month} className="border border-white/20 rounded-lg overflow-hidden">
                      <AccordionTrigger className="px-4 py-3 hover:bg-white/5 [&[data-state=open]]:bg-white/5">
                        <div className="flex items-center justify-between w-full pr-4">
                          <span className="text-white font-semibold">{monthName} {year}</span>
                          <span className="text-primary font-bold">{total} odsłon</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4">
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between py-2 px-3 bg-blue-500/10 rounded-lg">
                            <div className="flex items-center gap-2">
                              <Globe className="w-4 h-4 text-blue-400" />
                              <span className="text-white">Strona główna</span>
                            </div>
                            <span className="text-blue-400 font-bold">{data.home}</span>
                          </div>
                          
                          {tours.length > 0 && (
                            <div className="space-y-1">
                              {tours.map((tour) => (
                                <div key={tour.id} className="flex items-center justify-between py-2 px-3 bg-green-500/10 rounded-lg">
                                  <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-green-400" />
                                    <span className="text-white text-sm">{tour.title}</span>
                                  </div>
                                  <span className="text-green-400 font-bold">{data.tourViews[tour.id] || 0}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            );
          })()
        )}
      </Card>
    </div>
  );
}

// Media Section Component
function MediaSection({ token }: { token: string }) {
  const { toast } = useToast();
  const [section, setSection] = useState("hero");
  
  const { data: allMedia = [] } = useQuery<HomepageMedia[]>({
    queryKey: ["/api/admin/media"],
    queryFn: async () => {
      const res = await fetch("/api/admin/media", { headers: { Authorization: `Bearer ${token}` } });
      return res.json();
    },
  });

  const uploadMediaMutation = useMutation({
    mutationFn: async ({ file, section }: { file: File; section: string }) => {
      const formData = new FormData();
      formData.append("image", file);
      const uploadRes = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const { url } = await uploadRes.json();
      
      const mediaRes = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ section, imageUrl: url, orderIndex: allMedia.filter(m => m.section === section).length }),
      });
      return mediaRes.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media"] });
      toast({ title: "Zdjęcie dodane" });
    },
    onError: () => toast({ title: "Błąd", variant: "destructive" }),
  });

  const deleteMediaMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/media/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media"] });
      toast({ title: "Usunięto" });
    },
  });

  const sections = [
    { id: "hero", label: "Hero (główny baner)" },
    { id: "about", label: "O nas" },
    { id: "gallery", label: "Galeria" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {sections.map((s) => (
          <Button key={s.id} variant={section === s.id ? "default" : "outline"}
            onClick={() => setSection(s.id)} className={section !== s.id ? "text-white border-white/30" : ""}>
            {s.label}
          </Button>
        ))}
      </div>

      <Card className="p-6 bg-white/10 border-white/20">
        <h3 className="text-lg font-semibold text-white mb-4">{sections.find(s => s.id === section)?.label}</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {allMedia.filter(m => m.section === section).map((media) => (
            <div key={media.id} className="relative aspect-video rounded-lg overflow-hidden group">
              <img src={media.imageUrl} alt="" className="w-full h-full object-cover" />
              <button onClick={() => deleteMediaMutation.mutate(media.id)}
                className="absolute top-2 right-2 p-1.5 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 className="w-4 h-4 text-white" />
              </button>
            </div>
          ))}
        </div>

        <label className="flex items-center justify-center gap-2 p-8 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-primary/50">
          <Upload className="w-6 h-6 text-white/60" />
          <span className="text-white/60">Dodaj zdjęcie do sekcji</span>
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => e.target.files?.[0] && uploadMediaMutation.mutate({ file: e.target.files[0], section })} />
        </label>
      </Card>
    </div>
  );
}

// Calendar Section Component
function CalendarSection({ token }: { token: string }) {
  const { toast } = useToast();
  const [selectedTour, setSelectedTour] = useState<number | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newCapacity, setNewCapacity] = useState(20);

  const { data: tours = [] } = useQuery<Tour[]>({
    queryKey: ["/api/tours"],
  });

  const { data: tourDates = [], refetch: refetchDates } = useQuery<TourDate[]>({
    queryKey: ["/api/admin/tours", selectedTour, "dates"],
    queryFn: async () => {
      if (!selectedTour) return [];
      const res = await fetch(`/api/admin/tours/${selectedTour}/dates`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.json();
    },
    enabled: !!selectedTour,
  });

  const createDateMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/admin/tours/${selectedTour}/dates`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ availableDate: newDate, capacity: newCapacity }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tours", selectedTour, "dates"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tours", selectedTour, "dates"] });
      setNewDate("");
      toast({ title: "Termin dodany" });
    },
    onError: () => toast({ title: "Błąd", variant: "destructive" }),
  });

  const deleteDateMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/dates/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tours", selectedTour, "dates"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tours", selectedTour, "dates"] });
      toast({ title: "Termin usunięty" });
    },
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("pl-PL", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-white/10 border-white/20">
        <h3 className="text-lg font-semibold text-white mb-4">Wybierz wycieczkę</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {tours.map((tour) => (
            <button
              key={tour.id}
              onClick={() => setSelectedTour(tour.id)}
              className={`p-4 rounded-lg border text-left transition-all ${
                selectedTour === tour.id
                  ? "bg-primary/20 border-primary text-white"
                  : "bg-white/5 border-white/20 text-white/80 hover:bg-white/10"
              }`}
              data-testid={`select-tour-${tour.id}`}
            >
              <span className="font-medium">{tour.title}</span>
              <span className="block text-sm text-white/60 mt-1">{tour.category}</span>
            </button>
          ))}
        </div>
      </Card>

      {selectedTour && (
        <Card className="p-6 bg-white/10 border-white/20">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">
              Dostępne terminy: {tours.find(t => t.id === selectedTour)?.title}
            </h3>
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <div className="flex-1 min-w-[200px]">
              <Label className="text-white/80">Data</Label>
              <Input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="bg-white/10 border-white/20 text-white"
                min={new Date().toISOString().split("T")[0]}
                data-testid="input-new-date"
              />
            </div>
            <div className="w-32">
              <Label className="text-white/80">Pojemność</Label>
              <Input
                type="number"
                value={newCapacity}
                onChange={(e) => setNewCapacity(parseInt(e.target.value) || 20)}
                className="bg-white/10 border-white/20 text-white"
                min={1}
                data-testid="input-capacity"
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={() => createDateMutation.mutate()}
                disabled={!newDate || createDateMutation.isPending}
                data-testid="button-add-date"
              >
                <Plus className="w-4 h-4 mr-2" /> Dodaj termin
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            {tourDates.length === 0 ? (
              <p className="text-white/60 text-center py-8">Brak dostępnych terminów dla tej wycieczki</p>
            ) : (
              tourDates.map((td) => {
                const spotsLeft = (td.capacity || 20) - (td.bookedCount || 0);
                return (
                  <div
                    key={td.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10"
                    data-testid={`tour-date-${td.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <CalendarIcon className="w-5 h-5 text-primary" />
                      <div>
                        <span className="text-white font-medium">{formatDate(td.availableDate)}</span>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-sm text-white/60">
                            <Users className="w-3 h-3 inline mr-1" />
                            {td.bookedCount || 0} / {td.capacity || 20} osób
                          </span>
                          <span className={`text-sm px-2 py-0.5 rounded-full ${
                            spotsLeft > 5 ? "bg-green-500/20 text-green-400" :
                            spotsLeft > 0 ? "bg-yellow-500/20 text-yellow-400" :
                            "bg-red-500/20 text-red-400"
                          }`}>
                            {spotsLeft > 0 ? `${spotsLeft} wolnych` : "Pełne"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteDateMutation.mutate(td.id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                      data-testid={`delete-date-${td.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

// Reservations Section Component
function ReservationsSection({ token }: { token: string }) {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: bookings = [], refetch } = useQuery<Booking[]>({
    queryKey: ["/api/admin/bookings"],
    queryFn: async () => {
      const res = await fetch("/api/admin/bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.json();
    },
  });

  const { data: tours = [] } = useQuery<Tour[]>({
    queryKey: ["/api/tours"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/bookings"] });
      toast({ title: "Status zaktualizowany" });
    },
  });

  const deleteBookingMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/bookings"] });
      toast({ title: "Rezerwacja usunięta" });
    },
  });

  const getTourTitle = (tourId: number) => tours.find(t => t.id === tourId)?.title || `Tour #${tourId}`;

  const filteredBookings = statusFilter === "all" 
    ? bookings 
    : bookings.filter(b => b.status === statusFilter);

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-400",
    confirmed: "bg-green-500/20 text-green-400",
    cancelled: "bg-red-500/20 text-red-400",
  };

  const statusLabels: Record<string, string> = {
    pending: "Oczekująca",
    confirmed: "Potwierdzona",
    cancelled: "Anulowana",
  };

  const formatDateTime = (dateStr: string | Date) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("pl-PL", { 
      year: "numeric", 
      month: "short", 
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="space-y-6">
      <Card className="p-4 bg-white/10 border-white/20">
        <div className="flex flex-wrap gap-2">
          {["all", "pending", "confirmed", "cancelled"].map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(status)}
              className={statusFilter !== status ? "text-white border-white/30" : ""}
              data-testid={`filter-${status}`}
            >
              {status === "all" ? "Wszystkie" : statusLabels[status]}
              <span className="ml-2 px-1.5 py-0.5 text-xs rounded-full bg-white/20">
                {status === "all" ? bookings.length : bookings.filter(b => b.status === status).length}
              </span>
            </Button>
          ))}
        </div>
      </Card>

      <div className="space-y-3">
        {filteredBookings.length === 0 ? (
          <Card className="p-8 bg-white/10 border-white/20 text-center">
            <ClipboardList className="w-12 h-12 text-white/30 mx-auto mb-3" />
            <p className="text-white/60">Brak rezerwacji</p>
          </Card>
        ) : (
          filteredBookings.map((booking) => (
            <Card key={booking.id} className="p-4 bg-white/10 border-white/20" data-testid={`booking-${booking.id}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[booking.status]}`}>
                      {statusLabels[booking.status]}
                    </span>
                    <span className="text-white/50 text-sm">#{booking.id}</span>
                  </div>
                  <h4 className="text-white font-medium">{booking.firstName} {booking.lastName}</h4>
                  <p className="text-white/60 text-sm">{booking.email} | {booking.phone}</p>
                  <p className="text-primary text-sm mt-1">{getTourTitle(booking.tourId)}</p>
                  <div className="flex items-center gap-4 mt-2 text-white/50 text-xs">
                    <span><Users className="w-3 h-3 inline mr-1" />{booking.partySize} os.</span>
                    <span><Clock className="w-3 h-3 inline mr-1" />{formatDateTime(booking.createdAt)}</span>
                    <span className="uppercase">{booking.language}</span>
                  </div>
                  {booking.notes && (
                    <p className="mt-2 p-2 rounded bg-white/5 text-white/70 text-sm">{booking.notes}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {booking.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => updateStatusMutation.mutate({ id: booking.id, status: "confirmed" })}
                        className="text-green-400 hover:text-green-300 hover:bg-green-500/20"
                        data-testid={`confirm-${booking.id}`}
                      >
                        <Check className="w-4 h-4 mr-1" /> Potwierdź
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => updateStatusMutation.mutate({ id: booking.id, status: "cancelled" })}
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                        data-testid={`cancel-${booking.id}`}
                      >
                        <XCircle className="w-4 h-4 mr-1" /> Anuluj
                      </Button>
                    </>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => deleteBookingMutation.mutate(booking.id)}
                    className="text-white/50 hover:text-red-400 hover:bg-red-500/20"
                    data-testid={`delete-booking-${booking.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

// Reviews Admin Section Component
function ReviewsAdminSection({ token }: { token: string }) {
  const { toast } = useToast();

  const { data: reviews = [], isLoading } = useQuery<Review[]>({
    queryKey: ["/api/admin/reviews"],
    queryFn: async () => {
      const res = await fetch("/api/admin/reviews", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.json();
    },
  });

  const approveMutation = useMutation({
    mutationFn: async ({ id, isApproved }: { id: number; isApproved: boolean }) => {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isApproved }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reviews"] });
      toast({ title: "Zaktualizowano status opinii" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`/api/admin/reviews/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reviews"] });
      toast({ title: "Opinia usunięta" });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-white">Opinie klientów ({reviews.length})</h3>
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-12 text-white/60">
          <Star className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Brak opinii do wyświetlenia</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id} className="bg-white/10 border-white/20 p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-medium text-white">{review.name}</span>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < (review.rating || 5) ? "fill-yellow-400 text-yellow-400" : "text-white/20"}`}
                        />
                      ))}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded ${review.isApproved ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                      {review.isApproved ? "Zatwierdzona" : "Oczekuje"}
                    </span>
                  </div>
                  {review.email && (
                    <p className="text-white/50 text-sm mb-2">{review.email}</p>
                  )}
                  <p className="text-white/80">{review.comment}</p>
                  <p className="text-white/40 text-xs mt-2">
                    {new Date(review.createdAt).toLocaleDateString("pl-PL")}
                  </p>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button
                    size="sm"
                    variant={review.isApproved ? "outline" : "default"}
                    onClick={() => approveMutation.mutate({ id: review.id, isApproved: !review.isApproved })}
                    data-testid={`button-toggle-approve-${review.id}`}
                  >
                    {review.isApproved ? <XCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      if (confirm("Czy na pewno chcesz usunąć tę opinię?")) {
                        deleteMutation.mutate(review.id);
                      }
                    }}
                    data-testid={`button-delete-review-${review.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Newsletter Section Component
function NewsletterSection({ token }: { token: string }) {
  const { toast } = useToast();

  const { data: subscribers = [], isLoading } = useQuery<NewsletterSubscriber[]>({
    queryKey: ["/api/admin/newsletter"],
    queryFn: async () => {
      const res = await fetch("/api/admin/newsletter", { headers: { Authorization: `Bearer ${token}` } });
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`/api/admin/newsletter/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/newsletter"] });
      toast({ title: "Subskrybent usunięty" });
    },
  });

  const activeCount = subscribers.filter(s => s.isActive).length;

  if (isLoading) {
    return <div className="text-white/60">Ładowanie...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white/5 border-white/10 p-4">
          <div className="text-white/60 text-sm">Wszystkich subskrybentów</div>
          <div className="text-3xl font-bold text-white">{subscribers.length}</div>
        </Card>
        <Card className="bg-white/5 border-white/10 p-4">
          <div className="text-white/60 text-sm">Aktywnych</div>
          <div className="text-3xl font-bold text-green-400">{activeCount}</div>
        </Card>
        <Card className="bg-white/5 border-white/10 p-4">
          <div className="text-white/60 text-sm">Wypisanych</div>
          <div className="text-3xl font-bold text-red-400">{subscribers.length - activeCount}</div>
        </Card>
      </div>

      <Card className="bg-white/5 border-white/10 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Lista subskrybentów</h3>
        {subscribers.length === 0 ? (
          <p className="text-white/60">Brak subskrybentów.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-white/60 font-medium">Email</th>
                  <th className="text-left py-3 px-4 text-white/60 font-medium">Język</th>
                  <th className="text-left py-3 px-4 text-white/60 font-medium">Status</th>
                  <th className="text-left py-3 px-4 text-white/60 font-medium">Data zapisu</th>
                  <th className="text-right py-3 px-4 text-white/60 font-medium">Akcje</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((sub) => (
                  <tr key={sub.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-4 text-white">{sub.email}</td>
                    <td className="py-3 px-4 text-white/80 uppercase">{sub.language}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                        sub.isActive 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {sub.isActive ? 'Aktywny' : 'Wypisany'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-white/60">
                      {sub.createdAt ? new Date(sub.createdAt).toLocaleDateString('pl-PL') : '-'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          if (confirm("Czy na pewno chcesz usunąć tego subskrybenta?")) {
                            deleteMutation.mutate(sub.id);
                          }
                        }}
                        data-testid={`button-delete-subscriber-${sub.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

// Editable element interface
interface EditableField {
  key: string;
  label: string;
  section: string;
  type: "text" | "textarea";
  defaultPl: string;
  defaultEn: string;
  defaultEs: string;
  defaultPt: string;
}

// All editable fields on the homepage - MUST MATCH translations.ts exactly
const EDITABLE_FIELDS: EditableField[] = [
  { key: "hero_headline", label: "Tytuł Hero", section: "hero", type: "text", 
    defaultPl: "Niezapomniane doświadczenia, ekskluzywne podróże", 
    defaultEn: "Unforgettable experiences, exclusive journeys", 
    defaultEs: "Experiencias inolvidables, viajes exclusivos", 
    defaultPt: "Experiências inesquecíveis, viagens exclusivas" },
  { key: "hero_subheading", label: "Podtytuł Hero", section: "hero", type: "textarea",
    defaultPl: "Odkryj ukryte skarby Portugalii z naszymi ekskluzywnymi wycieczkami. Luksus, przygoda i autentyczne chwile stworzone specjalnie dla Ciebie.",
    defaultEn: "Discover Portugal's hidden treasures with our premium guided tours. Luxury, adventure, and authentic moments tailored just for you.",
    defaultEs: "Descubre los tesoros ocultos de Portugal con nuestros tours premium. Lujo, aventura y momentos auténticos hechos especialmente para ti.",
    defaultPt: "Descubra os tesouros escondidos de Portugal com os nossos passeios premium. Luxo, aventura e momentos autênticos feitos especialmente para si." },
  { key: "hero_button", label: "Przycisk Hero", section: "hero", type: "text",
    defaultPl: "Zobacz wycieczki", defaultEn: "Explore Tours", defaultEs: "Ver Tours", defaultPt: "Ver Passeios" },
  { key: "about_title", label: "Tytuł O nas", section: "about", type: "text",
    defaultPl: "Luksus, przygoda i wyjątkowe chwile dopasowane do Ciebie",
    defaultEn: "Luxury, adventure, and unique moments tailored to you",
    defaultEs: "Lujo, aventura y momentos únicos hechos para ti",
    defaultPt: "Luxo, aventura e momentos únicos feitos para si" },
  { key: "about_description", label: "Opis O nas", section: "about", type: "textarea",
    defaultPl: "W Lisboa Bonita Tours wierzymy, że podróżowanie to coś więcej niż zwiedzanie. Nasze starannie przygotowane doświadczenia łączą autentyczną lokalną kulturę, zapierające dech w piersiach krajobrazy i usługi premium, tworząc niezapomniane wspomnienia. Niezależnie od tego, czy odkrywasz zabytkowe pałace, delektujesz się światowej klasy winami, czy odkrywasz ukryte perły wybrzeża, nasi eksperci dopilnują, aby każda chwila przekroczyła Twoje oczekiwania.",
    defaultEn: "At Lisboa Bonita Tours, we believe that travel should be more than just sightseeing. Our carefully curated experiences combine authentic local culture, breathtaking scenery, and premium service to create unforgettable memories. Whether you're exploring historic palaces, savoring world-class wines, or discovering hidden coastal gems, our expert guides ensure every moment exceeds your expectations.",
    defaultEs: "En Lisboa Bonita Tours creemos que viajar es mucho más que hacer turismo. Nuestras experiencias cuidadosamente seleccionadas combinan cultura local auténtica, paisajes impresionantes y servicio premium para crear recuerdos inolvidables. Ya sea explorando palacios históricos, degustando vinos de clase mundial o descubriendo joyas costeras ocultas, nuestros guías expertos aseguran que cada momento supere tus expectativas.",
    defaultPt: "Na Lisboa Bonita Tours acreditamos que viajar é muito mais do que fazer turismo. As nossas experiências cuidadosamente selecionadas combinam cultura local autêntica, paisagens deslumbrantes e serviço premium para criar memórias inesquecíveis. Quer esteja a explorar palácios históricos, a saborear vinhos de classe mundial ou a descobrir joias costeiras escondidas, os nossos guias especialistas garantem que cada momento supere as suas expectativas." },
  { key: "tours_title", label: "Tytuł sekcji Wycieczki", section: "tours", type: "text",
    defaultPl: "Nasze wyjątkowe doświadczenia", defaultEn: "Our Signature Experiences", defaultEs: "Nuestras experiencias exclusivas", defaultPt: "As nossas experiências exclusivas" },
  { key: "reviews_title", label: "Tytuł sekcji Opinie", section: "reviews", type: "text",
    defaultPl: "Nie lubimy się chwalić, ale zmieniamy zasady gry", defaultEn: "We don't like to brag, but we're changing the game", defaultEs: "No nos gusta presumir, pero estamos cambiando las reglas", defaultPt: "Não gostamos de nos gabar, mas estamos a mudar as regras" },
];

// Homepage Section Component - Visual WYSIWYG Editor
function HomepageSection({ token }: { token: string }) {
  const { toast } = useToast();
  const [editingField, setEditingField] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [previewLang, setPreviewLang] = useState<"pl" | "en" | "es" | "pt">("pl");
  
  // Content state for all fields
  const [content, setContent] = useState<Record<string, { pl: string; en: string; es: string; pt: string }>>({});
  
  // Stats state (separate due to complex structure) - MUST MATCH translations.ts
  const [stats, setStats] = useState({
    stat1Value: "100+",
    stat1LabelPl: "100+ wycieczek",
    stat1LabelEn: "100+ Tours",
    stat1LabelEs: "100+ Tours",
    stat1LabelPt: "100+ Passeios",
    stat2Value: "5.0",
    stat2LabelPl: "Ocena 5 gwiazdek",
    stat2LabelEn: "5-Star Rated",
    stat2LabelEs: "5 Estrellas",
    stat2LabelPt: "5 Estrelas",
    stat3Value: "15+",
    stat3LabelPl: "Ekspertów przewodników",
    stat3LabelEn: "Expert Guides",
    stat3LabelEs: "Guías Expertos",
    stat3LabelPt: "Guias Especialistas",
  });

  const { data: settings = [], isLoading } = useQuery<SiteSetting[]>({
    queryKey: ["/api/admin/settings"],
    queryFn: async () => {
      const res = await fetch("/api/admin/settings", { headers: { Authorization: `Bearer ${token}` } });
      return res.json();
    },
  });

  // Track if we've initialized content
  const hasInitialized = useRef(false);
  const settingsKey = settings.map(s => `${s.key}:${s.value}`).join('|');

  // Initialize content from settings or defaults
  useEffect(() => {
    if (settings.length === 0) return;
    
    const newContent: Record<string, { pl: string; en: string; es: string; pt: string }> = {};
    
    EDITABLE_FIELDS.forEach(field => {
      const setting = settings.find(s => s.key === field.key);
      if (setting) {
        try {
          const parsed = JSON.parse(setting.value || "{}");
          newContent[field.key] = {
            pl: parsed.pl || field.defaultPl,
            en: parsed.en || field.defaultEn,
            es: parsed.es || field.defaultEs,
            pt: parsed.pt || field.defaultPt,
          };
        } catch {
          newContent[field.key] = { pl: field.defaultPl, en: field.defaultEn, es: field.defaultEs, pt: field.defaultPt };
        }
      } else {
        newContent[field.key] = { pl: field.defaultPl, en: field.defaultEn, es: field.defaultEs, pt: field.defaultPt };
      }
    });
    
    setContent(newContent);

    // Load stats
    const aboutStats = settings.find(s => s.key === "about_stats");
    if (aboutStats?.value) {
      try {
        const parsed = JSON.parse(aboutStats.value);
        setStats(parsed);
      } catch (e) {
        console.error("Failed to parse about_stats", e);
      }
    }
    
    hasInitialized.current = true;
  }, [settingsKey]);

  const translateText = async (text: string, targetLang: string): Promise<string> => {
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text, targetLang }),
      });
      if (!res.ok) throw new Error("Translation failed");
      const data = await res.json();
      return data.translatedText || text;
    } catch (e) {
      console.error("Translation error:", e);
      return text;
    }
  };

  const handlePolishChange = async (fieldKey: string, newValue: string) => {
    setContent(prev => ({
      ...prev,
      [fieldKey]: { ...prev[fieldKey], pl: newValue }
    }));
  };

  const handleAutoTranslate = async (fieldKey: string) => {
    const polishText = content[fieldKey]?.pl;
    if (!polishText || polishText.length < 2) return;
    
    setIsTranslating(true);
    try {
      const [enText, esText, ptText] = await Promise.all([
        translateText(polishText, "en"),
        translateText(polishText, "es"),
        translateText(polishText, "pt"),
      ]);
      setContent(prev => ({
        ...prev,
        [fieldKey]: { ...prev[fieldKey], en: enText, es: esText, pt: ptText }
      }));
      toast({ title: "Przetlumaczono!" });
    } catch (e) {
      console.error("Auto-translation failed:", e);
      toast({ title: "Blad tlumaczenia", variant: "destructive" });
    } finally {
      setIsTranslating(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (fieldKey: string) => {
      const fieldContent = content[fieldKey];
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          key: fieldKey,
          value: JSON.stringify(fieldContent),
          valuePl: fieldContent.pl,
          namespace: EDITABLE_FIELDS.find(f => f.key === fieldKey)?.section || "general",
        }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Zapisano!" });
      setEditingField(null);
    },
    onError: () => toast({ title: "Blad zapisu", variant: "destructive" }),
  });

  const saveStatsMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          key: "about_stats",
          value: JSON.stringify(stats),
          valuePl: JSON.stringify(stats),
          namespace: "about",
        }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Zapisano statystyki!" });
      setEditingField(null);
    },
  });

  const getContentForLang = (fieldKey: string): string => {
    return content[fieldKey]?.[previewLang] || "";
  };

  const getStatLabelForLang = (statNum: number): string => {
    const langKey = previewLang === "pl" ? "Pl" : previewLang === "es" ? "Es" : previewLang === "pt" ? "Pt" : "En";
    return stats[`stat${statNum}Label${langKey}` as keyof typeof stats] || "";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Editable overlay component
  const EditableOverlay = ({ fieldKey, children, className = "" }: { fieldKey: string; children: React.ReactNode; className?: string }) => (
    <div 
      className={`relative group cursor-pointer ${className}`}
      onClick={() => setEditingField(fieldKey)}
    >
      {children}
      <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary/50 group-hover:bg-primary/10 rounded transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
        <span className="bg-primary text-white text-xs px-2 py-1 rounded">Kliknij aby edytowac</span>
      </div>
    </div>
  );

  // Edit modal
  const EditModal = () => {
    if (!editingField) return null;

    // Special handling for stats
    if (editingField === "stats") {
      return (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setEditingField(null)}>
          <Card className="bg-slate-900 border-white/20 p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-white text-lg font-semibold">Edytuj statystyki</h3>
              <Button size="icon" variant="ghost" onClick={() => setEditingField(null)}>
                <X className="w-4 h-4 text-white" />
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {[1, 2, 3].map((num) => (
                <div key={num} className="p-4 bg-white/5 rounded-lg">
                  <h4 className="text-white font-medium mb-3">Statystyka {num}</h4>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-white/60 text-xs">Wartosc</Label>
                      <Input
                        value={stats[`stat${num}Value` as keyof typeof stats]}
                        onChange={(e) => setStats(prev => ({ ...prev, [`stat${num}Value`]: e.target.value }))}
                        className="bg-white/10 border-white/20 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-white/60 text-xs">PL</Label>
                      <Input
                        value={stats[`stat${num}LabelPl` as keyof typeof stats]}
                        onChange={(e) => setStats(prev => ({ ...prev, [`stat${num}LabelPl`]: e.target.value }))}
                        className="bg-white/10 border-white/20 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-white/60 text-xs">EN</Label>
                      <Input
                        value={stats[`stat${num}LabelEn` as keyof typeof stats]}
                        onChange={(e) => setStats(prev => ({ ...prev, [`stat${num}LabelEn`]: e.target.value }))}
                        className="bg-white/10 border-white/20 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-white/60 text-xs">ES</Label>
                      <Input
                        value={stats[`stat${num}LabelEs` as keyof typeof stats]}
                        onChange={(e) => setStats(prev => ({ ...prev, [`stat${num}LabelEs`]: e.target.value }))}
                        className="bg-white/10 border-white/20 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-white/60 text-xs">PT</Label>
                      <Input
                        value={stats[`stat${num}LabelPt` as keyof typeof stats]}
                        onChange={(e) => setStats(prev => ({ ...prev, [`stat${num}LabelPt`]: e.target.value }))}
                        className="bg-white/10 border-white/20 text-white"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <Button onClick={() => saveStatsMutation.mutate()} disabled={saveStatsMutation.isPending} className="w-full">
              {saveStatsMutation.isPending ? "Zapisywanie..." : "Zapisz statystyki"}
            </Button>
          </Card>
        </div>
      );
    }

    const field = EDITABLE_FIELDS.find(f => f.key === editingField);
    if (!field) return null;

    return (
      <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setEditingField(null)}>
        <Card className="bg-slate-900 border-white/20 p-6 max-w-lg w-full" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white text-lg font-semibold">{field.label}</h3>
            <Button size="icon" variant="ghost" onClick={() => setEditingField(null)}>
              <X className="w-4 h-4 text-white" />
            </Button>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label className="text-white/80 text-sm mb-1 block">Polski (glowny)</Label>
              {field.type === "textarea" ? (
                <Textarea
                  value={content[editingField]?.pl || ""}
                  onChange={(e) => handlePolishChange(editingField, e.target.value)}
                  className="bg-white/10 border-white/20 text-white min-h-[100px]"
                  placeholder="Wpisz po polsku..."
                />
              ) : (
                <Input
                  value={content[editingField]?.pl || ""}
                  onChange={(e) => handlePolishChange(editingField, e.target.value)}
                  className="bg-white/10 border-white/20 text-white"
                  placeholder="Wpisz po polsku..."
                />
              )}
            </div>
            
            <Button 
              variant="outline" 
              onClick={() => handleAutoTranslate(editingField)} 
              disabled={isTranslating}
              className="w-full text-white border-white/30"
            >
              {isTranslating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Tlumacze...
                </>
              ) : (
                <>
                  <Globe className="w-4 h-4 mr-2" />
                  Auto-tlumacz na EN/ES/PT
                </>
              )}
            </Button>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 bg-white/5 rounded">
                <span className="text-white/50">EN:</span>
                <p className="text-white/80 truncate">{content[editingField]?.en || "-"}</p>
              </div>
              <div className="p-2 bg-white/5 rounded">
                <span className="text-white/50">ES:</span>
                <p className="text-white/80 truncate">{content[editingField]?.es || "-"}</p>
              </div>
              <div className="p-2 bg-white/5 rounded">
                <span className="text-white/50">PT:</span>
                <p className="text-white/80 truncate">{content[editingField]?.pt || "-"}</p>
              </div>
            </div>
            
            <Button 
              onClick={() => saveMutation.mutate(editingField)} 
              disabled={saveMutation.isPending}
              className="w-full"
            >
              {saveMutation.isPending ? "Zapisywanie..." : "Zapisz"}
            </Button>
          </div>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Language Preview Switcher */}
      <Card className="p-4 bg-white/10 border-white/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Eye className="w-5 h-5 text-primary" />
            <span className="text-white font-medium">Podglad strony - kliknij na element aby go edytowac</span>
          </div>
          <div className="flex gap-1">
            {(["pl", "en", "es", "pt"] as const).map((lang) => (
              <Button
                key={lang}
                variant={previewLang === lang ? "default" : "ghost"}
                size="sm"
                onClick={() => setPreviewLang(lang)}
                className={previewLang !== lang ? "text-white/60" : ""}
              >
                {lang.toUpperCase()}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {/* Visual Homepage Preview */}
      <div className="rounded-xl overflow-hidden border border-white/20 bg-gradient-to-b from-slate-900 to-black">
        {/* Hero Section Preview */}
        <div className="relative h-64 bg-gradient-to-b from-blue-900/50 to-black/80 flex items-center justify-center p-6">
          <div className="text-center max-w-2xl">
            <EditableOverlay fieldKey="hero_headline">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white mb-3">
                {getContentForLang("hero_headline") || "Odkryj Portugalie z Nami"}
              </h1>
            </EditableOverlay>
            
            <EditableOverlay fieldKey="hero_subheading">
              <p className="text-white/80 text-sm mb-4">
                {getContentForLang("hero_subheading") || "Ekskluzywne wycieczki po Lizbonie"}
              </p>
            </EditableOverlay>
            
            <EditableOverlay fieldKey="hero_button">
              <Button size="sm" className="bg-primary">
                {getContentForLang("hero_button") || "Zobacz wycieczki"}
              </Button>
            </EditableOverlay>
          </div>
        </div>

        {/* Tours Section Preview */}
        <div className="p-6 border-t border-white/10">
          <EditableOverlay fieldKey="tours_title" className="mb-4">
            <h2 className="font-serif text-xl font-semibold text-white text-center">
              {getContentForLang("tours_title") || "Nasze Wycieczki"}
            </h2>
          </EditableOverlay>
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/5 rounded-lg p-3 h-24 flex items-center justify-center text-white/30 text-xs">
                Wycieczka {i}
              </div>
            ))}
          </div>
        </div>

        {/* About Section Preview */}
        <div className="p-6 border-t border-white/10">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <EditableOverlay fieldKey="about_title" className="mb-3">
                <h2 className="font-serif text-xl font-semibold text-white">
                  {getContentForLang("about_title") || "O nas"}
                </h2>
              </EditableOverlay>
              
              <EditableOverlay fieldKey="about_description">
                <p className="text-white/70 text-sm">
                  {getContentForLang("about_description") || "Jestesmy zespolem pasjonatow Portugalii..."}
                </p>
              </EditableOverlay>
              
              <div 
                className="grid grid-cols-3 gap-2 mt-4 cursor-pointer group"
                onClick={() => setEditingField("stats")}
              >
                {[1, 2, 3].map((num) => (
                  <div key={num} className="text-center p-2 rounded bg-white/5 group-hover:bg-primary/10 transition-colors">
                    <div className="w-5 h-5 mx-auto mb-1 rounded-full bg-primary/20 flex items-center justify-center">
                      {num === 1 && <MapPin className="w-3 h-3 text-primary" />}
                      {num === 2 && <Star className="w-3 h-3 text-primary" />}
                      {num === 3 && <Users className="w-3 h-3 text-primary" />}
                    </div>
                    <div className="text-sm font-bold text-white">{stats[`stat${num}Value` as keyof typeof stats]}</div>
                    <div className="text-[10px] text-white/60">{getStatLabelForLang(num)}</div>
                  </div>
                ))}
                <div className="col-span-3 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs text-primary">Kliknij aby edytowac statystyki</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white/5 rounded aspect-square flex items-center justify-center text-white/30 text-xs">
                  Zdjecie {i}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews Section Preview */}
        <div className="p-6 border-t border-white/10">
          <EditableOverlay fieldKey="reviews_title" className="mb-4">
            <h2 className="font-serif text-xl font-semibold text-white text-center">
              {getContentForLang("reviews_title") || "Opinie klientow"}
            </h2>
          </EditableOverlay>
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/5 rounded-lg p-3 h-20 flex items-center justify-center text-white/30 text-xs">
                Opinia {i}
              </div>
            ))}
          </div>
        </div>
      </div>

      <EditModal />
    </div>
  );
}

// Content Section Component
function ContentSection({ token }: { token: string }) {
  const { toast } = useToast();
  const [editKey, setEditKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editValuePl, setEditValuePl] = useState("");

  const { data: settings = [] } = useQuery<SiteSetting[]>({
    queryKey: ["/api/admin/settings"],
    queryFn: async () => {
      const res = await fetch("/api/admin/settings", { headers: { Authorization: `Bearer ${token}` } });
      return res.json();
    },
  });

  const updateSettingMutation = useMutation({
    mutationFn: async ({ key, value, valuePl, namespace }: { key: string; value: string; valuePl: string; namespace: string }) => {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ key, value, valuePl, namespace }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      setEditKey(null);
      toast({ title: "Zapisano" });
    },
  });

  const contentItems = [
    { key: "hero_title", label: "Tytuł Hero", namespace: "hero", icon: Globe },
    { key: "hero_subtitle", label: "Podtytuł Hero", namespace: "hero", icon: Globe },
    { key: "about_text", label: "Tekst O nas", namespace: "about", icon: Settings },
    { key: "contact_phone", label: "Telefon", namespace: "contact", icon: Phone },
    { key: "contact_email", label: "Email", namespace: "contact", icon: Mail },
    { key: "footer_text", label: "Tekst stopki", namespace: "footer", icon: Settings },
  ];

  const startEdit = (key: string) => {
    const existing = settings.find(s => s.key === key);
    setEditKey(key);
    setEditValue(existing?.value || "");
    setEditValuePl(existing?.valuePl || "");
  };

  const saveEdit = (key: string, namespace: string) => {
    updateSettingMutation.mutate({ key, value: editValue, valuePl: editValuePl, namespace });
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-white/10 border-white/20">
        <h3 className="text-lg font-semibold text-white mb-4">Edycja treści strony</h3>
        <div className="space-y-4">
          {contentItems.map((item) => {
            const setting = settings.find(s => s.key === item.key);
            const isEditing = editKey === item.key;
            
            return (
              <div key={item.key} className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-3 mb-2">
                  <item.icon className="w-5 h-5 text-primary" />
                  <span className="font-medium text-white">{item.label}</span>
                </div>
                
                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-white/60 text-xs">EN</Label>
                      <Input value={editValue} onChange={(e) => setEditValue(e.target.value)}
                        className="bg-white/10 border-white/20 text-white" />
                    </div>
                    <div>
                      <Label className="text-white/60 text-xs">PL</Label>
                      <Input value={editValuePl} onChange={(e) => setEditValuePl(e.target.value)}
                        className="bg-white/10 border-white/20 text-white" />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => saveEdit(item.key, item.namespace)}>Zapisz</Button>
                      <Button size="sm" variant="outline" onClick={() => setEditKey(null)} className="text-white border-white/30">Anuluj</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="text-white/60 text-sm">
                      {setting?.value || <span className="italic">Nie ustawiono</span>}
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => startEdit(item.key)} className="text-white/70">
                      <Pencil className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
