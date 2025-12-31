import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Star, Send, User, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/LanguageContext";
import { queryClient } from "@/lib/queryClient";
import useEmblaCarousel from "embla-carousel-react";
import type { Review, SiteSetting } from "@shared/schema";

export default function ReviewsSection() {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    rating: 5,
    comment: "",
  });

  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    loop: true, 
    align: "start",
    slidesToScroll: 1,
  });
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ["/api/reviews"],
  });

  const { data: settings = [] } = useQuery<SiteSetting[]>({
    queryKey: ["/api/settings"],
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

  const submitReviewMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
      setFormData({ name: "", email: "", rating: 5, comment: "" });
      setShowForm(false);
      toast({
        title: language === "pl" ? "Dziękujemy za opinię!" : 
               language === "es" ? "¡Gracias por tu opinión!" :
               language === "pt" ? "Obrigado pela sua opinião!" : "Thank you for your review!",
        description: language === "pl" ? "Twoja opinia zostanie opublikowana po weryfikacji." :
                     language === "es" ? "Tu opinión se publicará después de la verificación." :
                     language === "pt" ? "Sua opinião será publicada após verificação." :
                     "Your review will be published after verification.",
      });
    },
    onError: () => {
      toast({
        title: language === "pl" ? "Błąd" : "Error",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.comment) {
      toast({
        title: language === "pl" ? "Proszę wypełnić wymagane pola" : "Please fill in required fields",
        variant: "destructive",
      });
      return;
    }
    submitReviewMutation.mutate(formData);
  };

  const translations = {
    title: {
      pl: "Opinie naszych klientów",
      en: "Customer Reviews",
      es: "Opiniones de nuestros clientes",
      pt: "Opiniões dos nossos clientes",
    },
    writeReview: {
      pl: "Napisz opinię",
      en: "Write a Review",
      es: "Escribir una opinión",
      pt: "Escrever uma opinião",
    },
    addReview: {
      pl: "Dodaj opinię",
      en: "Add Review",
      es: "Añadir opinión",
      pt: "Adicionar opinião",
    },
    name: {
      pl: "Imię",
      en: "Name",
      es: "Nombre",
      pt: "Nome",
    },
    email: {
      pl: "Email (opcjonalnie)",
      en: "Email (optional)",
      es: "Email (opcional)",
      pt: "Email (opcional)",
    },
    rating: {
      pl: "Ocena",
      en: "Rating",
      es: "Calificación",
      pt: "Avaliação",
    },
    comment: {
      pl: "Twoja opinia",
      en: "Your review",
      es: "Tu opinión",
      pt: "Sua opinião",
    },
    submit: {
      pl: "Wyślij opinię",
      en: "Submit Review",
      es: "Enviar opinión",
      pt: "Enviar opinião",
    },
    noReviews: {
      pl: "Brak opinii. Bądź pierwszą osobą, która podzieli się swoją opinią!",
      en: "No reviews yet. Be the first to share your experience!",
      es: "Sin opiniones todavía. ¡Sé el primero en compartir tu experiencia!",
      pt: "Sem opiniões ainda. Seja o primeiro a compartilhar sua experiência!",
    },
    close: {
      pl: "Zamknij",
      en: "Close",
      es: "Cerrar",
      pt: "Fechar",
    },
  };

  const t = (key: keyof typeof translations) => translations[key][language as keyof typeof translations.title] || translations[key].en;

  const approvedReviews = reviews.filter(r => r.isApproved);

  return (
    <section className="py-12 sm:py-16 lg:py-24 bg-gradient-to-b from-transparent to-black/20" data-testid="section-reviews">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold mb-8 sm:mb-12 text-center text-white" data-testid="text-reviews-heading">
          {getEditableContent("reviews_title", t("title"))}
        </h2>

        {approvedReviews.length === 0 ? (
          <div className="text-center py-12 text-white/60">
            <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>{t("noReviews")}</p>
          </div>
        ) : (
          <div className="relative">
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex gap-6">
                {approvedReviews.map((review) => (
                  <div
                    key={review.id}
                    className="flex-none w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] min-w-0"
                  >
                    <div
                      className="h-full p-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 transition-all duration-300 hover:bg-white/15"
                      data-testid={`review-card-${review.id}`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
                            <User className="w-6 h-6 text-primary" />
                          </div>
                          <span className="font-medium text-white text-lg">{review.name}</span>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-5 h-5 ${i < (review.rating || 5) ? "fill-yellow-400 text-yellow-400" : "text-white/20"}`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-white/80 text-base leading-relaxed line-clamp-4">{review.comment}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {approvedReviews.length > 1 && (
              <>
                <button
                  onClick={scrollPrev}
                  disabled={!canScrollPrev}
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  data-testid="button-reviews-prev"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={scrollNext}
                  disabled={!canScrollNext}
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  data-testid="button-reviews-next"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Button
            onClick={() => setShowForm(true)}
            size="lg"
            className="gap-2"
            data-testid="button-add-review"
          >
            <Plus className="w-5 h-5" />
            {t("addReview")}
          </Button>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowForm(false)}>
            <div 
              className="relative w-full max-w-md bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl border border-white/10 p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowForm(false)}
                className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
                data-testid="button-close-review-form"
              >
                <X className="w-6 h-6" />
              </button>

              <h3 className="font-serif text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Send className="w-5 h-5 text-primary" />
                {t("writeReview")}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="text-white/80">{t("name")} *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-white/10 border-white/20 text-white mt-1"
                    required
                    data-testid="input-review-name"
                  />
                </div>
                <div>
                  <Label className="text-white/80">{t("email")}</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-white/10 border-white/20 text-white mt-1"
                    data-testid="input-review-email"
                  />
                </div>
                <div>
                  <Label className="text-white/80">{t("rating")}</Label>
                  <div className="flex gap-2 mt-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData({ ...formData, rating: star })}
                        className="focus:outline-none transition-transform hover:scale-110"
                        data-testid={`button-star-${star}`}
                      >
                        <Star
                          className={`w-8 h-8 transition-colors ${
                            star <= formData.rating ? "fill-yellow-400 text-yellow-400" : "text-white/30 hover:text-yellow-400/50"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="text-white/80">{t("comment")} *</Label>
                  <Textarea
                    value={formData.comment}
                    onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                    className="bg-white/10 border-white/20 text-white min-h-[120px] mt-1"
                    required
                    data-testid="input-review-comment"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={submitReviewMutation.isPending}
                  data-testid="button-submit-review"
                >
                  {submitReviewMutation.isPending ? "..." : t("submit")}
                </Button>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
