import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Pencil, Trash2, Upload, X, LogOut, Lock, Image as ImageIcon, Euro, Clock } from "lucide-react";
import type { Tour } from "@shared/schema";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [editingTour, setEditingTour] = useState<Tour | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    title: "",
    titlePl: "",
    description: "",
    descriptionPl: "",
    price: 0,
    originalPrice: 0,
    duration: "",
    category: "Van Tours",
    images: [] as string[],
    rating: 5,
    onSale: false,
    featured: false,
  });

  useEffect(() => {
    const savedToken = localStorage.getItem("adminToken");
    if (savedToken) {
      setToken(savedToken);
      setIsAuthenticated(true);
    }
  }, []);

  const { data: tours = [], isLoading } = useQuery<Tour[]>({
    queryKey: ["/api/tours"],
    enabled: isAuthenticated,
  });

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

  const createTourMutation = useMutation({
    mutationFn: async (tour: typeof formData) => {
      const res = await fetch("/api/admin/tours", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(tour),
      });
      if (!res.ok) throw new Error("Failed to create tour");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tours"] });
      resetForm();
      toast({ title: "Wycieczka utworzona" });
    },
    onError: () => {
      toast({ title: "Błąd tworzenia wycieczki", variant: "destructive" });
    },
  });

  const updateTourMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof formData }) => {
      const res = await fetch(`/api/admin/tours/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update tour");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tours"] });
      resetForm();
      toast({ title: "Wycieczka zaktualizowana" });
    },
    onError: () => {
      toast({ title: "Błąd aktualizacji", variant: "destructive" });
    },
  });

  const deleteTourMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/tours/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete tour");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tours"] });
      toast({ title: "Wycieczka usunięta" });
    },
    onError: () => {
      toast({ title: "Błąd usuwania", variant: "destructive" });
    },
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
      if (!res.ok) throw new Error("Failed to upload image");
      return res.json();
    },
    onSuccess: (data) => {
      setFormData((prev) => ({ ...prev, images: [...prev.images, data.url] }));
      toast({ title: "Zdjęcie dodane" });
    },
    onError: () => {
      toast({ title: "Błąd przesyłania zdjęcia", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      titlePl: "",
      description: "",
      descriptionPl: "",
      price: 0,
      originalPrice: 0,
      duration: "",
      category: "Van Tours",
      images: [],
      rating: 5,
      onSale: false,
      featured: false,
    });
    setEditingTour(null);
    setIsCreating(false);
  };

  const handleEdit = (tour: Tour) => {
    setEditingTour(tour);
    setIsCreating(true);
    setFormData({
      title: tour.title,
      titlePl: tour.titlePl || "",
      description: tour.description,
      descriptionPl: tour.descriptionPl || "",
      price: tour.price,
      originalPrice: tour.originalPrice || 0,
      duration: tour.duration || "",
      category: tour.category,
      images: tour.images || [],
      rating: tour.rating || 5,
      onSale: tour.onSale || false,
      featured: tour.featured || false,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTour) {
      updateTourMutation.mutate({ id: editingTour.id, data: formData });
    } else {
      createTourMutation.mutate(formData);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadImageMutation.mutate(file);
    }
  };

  const removeImage = async (index: number) => {
    const imageUrl = formData.images[index];
    if (imageUrl && imageUrl.startsWith("/attached_assets/uploads/")) {
      try {
        await fetch("/api/admin/images", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ url: imageUrl }),
        });
      } catch (error) {
        console.error("Failed to delete image from server:", error);
      }
    }
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-slate-900 to-black">
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-black/50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="font-serif text-2xl text-white">Panel Admina</h1>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditingTour(null);
                setFormData({
                  title: "",
                  titlePl: "",
                  description: "",
                  descriptionPl: "",
                  price: 0,
                  originalPrice: 0,
                  duration: "",
                  category: "Van Tours",
                  images: [],
                  rating: 5,
                  onSale: false,
                  featured: false,
                });
                setIsCreating(true);
              }}
              className="text-white border-white/30"
              data-testid="button-add-tour"
            >
              <Plus className="w-4 h-4 mr-2" />
              Dodaj wycieczkę
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-white/70 hover:text-white"
              data-testid="button-logout"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {isCreating ? (
          <Card className="p-6 bg-white/10 backdrop-blur-lg border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-2xl text-white">
                {editingTour ? "Edytuj wycieczkę" : "Nowa wycieczka"}
              </h2>
              <Button variant="ghost" size="icon" onClick={resetForm} className="text-white/70">
                <X className="w-5 h-5" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-white/80">Tytuł (EN)</Label>
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="bg-white/10 border-white/20 text-white"
                      required
                      data-testid="input-tour-title"
                    />
                  </div>
                  <div>
                    <Label className="text-white/80">Tytuł (PL)</Label>
                    <Input
                      value={formData.titlePl}
                      onChange={(e) => setFormData({ ...formData, titlePl: e.target.value })}
                      className="bg-white/10 border-white/20 text-white"
                      data-testid="input-tour-title-pl"
                    />
                  </div>
                  <div>
                    <Label className="text-white/80">Opis (EN)</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="bg-white/10 border-white/20 text-white min-h-[100px]"
                      required
                      data-testid="input-tour-description"
                    />
                  </div>
                  <div>
                    <Label className="text-white/80">Opis (PL)</Label>
                    <Textarea
                      value={formData.descriptionPl}
                      onChange={(e) => setFormData({ ...formData, descriptionPl: e.target.value })}
                      className="bg-white/10 border-white/20 text-white min-h-[100px]"
                      data-testid="input-tour-description-pl"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white/80 flex items-center gap-2">
                        <Euro className="w-4 h-4" /> Cena
                      </Label>
                      <Input
                        type="number"
                        value={formData.price || ""}
                        onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                        className="bg-white/10 border-white/20 text-white"
                        placeholder="0"
                        required
                        data-testid="input-tour-price"
                      />
                    </div>
                    <div>
                      <Label className="text-white/80">Stara cena</Label>
                      <Input
                        type="number"
                        value={formData.originalPrice || ""}
                        onChange={(e) => setFormData({ ...formData, originalPrice: parseFloat(e.target.value) || 0 })}
                        className="bg-white/10 border-white/20 text-white"
                        placeholder="0"
                        data-testid="input-tour-original-price"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-white/80 flex items-center gap-2">
                      <Clock className="w-4 h-4" /> Czas trwania
                    </Label>
                    <Input
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      className="bg-white/10 border-white/20 text-white"
                      placeholder="np. 8 godzin"
                      data-testid="input-tour-duration"
                    />
                  </div>

                  <div>
                    <Label className="text-white/80">Kategoria</Label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-white/10 border border-white/20 text-white rounded-md px-3 py-2"
                      data-testid="select-tour-category"
                    >
                      <option value="Van Tours">Van Tours</option>
                      <option value="Walking Tours">Walking Tours</option>
                      <option value="Private Tours">Private Tours</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={formData.onSale}
                        onCheckedChange={(checked) => setFormData({ ...formData, onSale: checked })}
                        data-testid="switch-tour-on-sale"
                      />
                      <Label className="text-white/80">Promocja</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={formData.featured}
                        onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                        data-testid="switch-tour-featured"
                      />
                      <Label className="text-white/80">Wyróżniona</Label>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-white/80 flex items-center gap-2 mb-3">
                  <ImageIcon className="w-4 h-4" /> Zdjęcia
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                  {formData.images.map((img, index) => (
                    <div key={index} className="relative group aspect-video rounded-lg overflow-hidden bg-white/10">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-red-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid={`button-remove-image-${index}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <label className="aspect-video rounded-lg border-2 border-dashed border-white/30 flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
                    <Upload className="w-8 h-8 text-white/40 mb-2" />
                    <span className="text-white/40 text-sm">Dodaj zdjęcie</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                      disabled={uploadImageMutation.isPending}
                      data-testid="input-upload-image"
                    />
                  </label>
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  type="submit"
                  disabled={createTourMutation.isPending || updateTourMutation.isPending}
                  className="flex-1"
                  data-testid="button-save-tour"
                >
                  {(createTourMutation.isPending || updateTourMutation.isPending) ? "Zapisywanie..." : "Zapisz wycieczkę"}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm} className="border-white/30 text-white">
                  Anuluj
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <div>
            <h2 className="font-serif text-2xl text-white mb-6">
              Wycieczki ({tours.length})
            </h2>

            {isLoading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : tours.length === 0 ? (
              <Card className="p-12 bg-white/10 backdrop-blur-lg border-white/20 text-center">
                <ImageIcon className="w-16 h-16 text-white/30 mx-auto mb-4" />
                <p className="text-white/60 mb-4">Brak wycieczek</p>
                <Button
                  onClick={() => setIsCreating(true)}
                  data-testid="button-add-first-tour"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Dodaj pierwszą wycieczkę
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tours.map((tour) => (
                  <Card
                    key={tour.id}
                    className="overflow-hidden bg-white/10 backdrop-blur-lg border-white/20"
                    data-testid={`card-tour-${tour.id}`}
                  >
                    <div className="aspect-video bg-white/5 relative">
                      {tour.images && tour.images.length > 0 ? (
                        <img
                          src={tour.images[0]}
                          alt={tour.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-12 h-12 text-white/20" />
                        </div>
                      )}
                      {tour.onSale && (
                        <span className="absolute top-2 left-2 px-2 py-1 bg-red-500 text-white text-xs rounded">
                          Promocja
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-white mb-1">{tour.title}</h3>
                      <p className="text-white/60 text-sm line-clamp-2 mb-3">
                        {tour.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">{tour.price}€</span>
                          {Number(tour.originalPrice) > 0 && Number(tour.originalPrice) > Number(tour.price) && (
                            <span className="text-white/40 line-through text-sm">
                              {tour.originalPrice}€
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(tour)}
                            className="text-white/70 hover:text-white"
                            data-testid={`button-edit-tour-${tour.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (confirm("Czy na pewno chcesz usunąć tę wycieczkę?")) {
                                deleteTourMutation.mutate(tour.id);
                              }
                            }}
                            className="text-red-400 hover:text-red-300"
                            data-testid={`button-delete-tour-${tour.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
