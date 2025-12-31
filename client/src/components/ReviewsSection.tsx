import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Star, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/LanguageContext";
import { queryClient } from "@/lib/queryClient";
import type { Review, SiteSetting } from "@shared/schema";

export default function ReviewsSection() {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    rating: 5,
    comment: "",
  });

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
  };

  const t = (key: keyof typeof translations) => translations[key][language as keyof typeof translations.title] || translations[key].en;

  return (
    <section className="py-12 sm:py-16 lg:py-24 bg-gradient-to-b from-transparent to-black/20" data-testid="section-reviews">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold mb-8 sm:mb-12 text-center text-white" data-testid="text-reviews-heading">
          {getEditableContent("reviews_title", t("title"))}
        </h2>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="space-y-6">
            {reviews.length === 0 ? (
              <div className="text-center py-12 text-white/60">
                <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>{t("noReviews")}</p>
              </div>
            ) : (
              reviews.slice(0, 6).map((review) => (
                <div
                  key={review.id}
                  className="p-5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10"
                  data-testid={`review-card-${review.id}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <span className="font-medium text-white">{review.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < (review.rating || 5) ? "fill-yellow-400 text-yellow-400" : "text-white/20"}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-white/80 text-sm">{review.comment}</p>
                </div>
              ))
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/10 p-6">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              {t("writeReview")}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-white/80">{t("name")} *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-white/10 border-white/20 text-white"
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
                  className="bg-white/10 border-white/20 text-white"
                  data-testid="input-review-email"
                />
              </div>
              <div>
                <Label className="text-white/80">{t("rating")}</Label>
                <div className="flex gap-2 mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormData({ ...formData, rating: star })}
                      className="focus:outline-none"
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
                  className="bg-white/10 border-white/20 text-white min-h-[100px]"
                  required
                  data-testid="input-review-comment"
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={submitReviewMutation.isPending}
                data-testid="button-submit-review"
              >
                {submitReviewMutation.isPending ? "..." : t("submit")}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
