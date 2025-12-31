import { useState } from "react";
import { Facebook, Instagram, Phone, Mail, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/LanguageContext";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";

export default function Footer() {
  const { t, language } = useLanguage();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  const subscribeMutation = useMutation({
    mutationFn: async (data: { email: string; language: string }) => {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to subscribe");
      return res.json();
    },
    onSuccess: () => {
      setIsSubscribed(true);
      setEmail("");
      toast({
        title: language === "pl" ? "Zapisano do newslettera!" :
               language === "es" ? "¡Suscrito al boletín!" :
               language === "pt" ? "Inscrito na newsletter!" :
               "Subscribed to newsletter!",
        description: language === "pl" ? "Będziesz otrzymywać informacje o nowych wycieczkach." :
                     language === "es" ? "Recibirás información sobre nuevos tours." :
                     language === "pt" ? "Receberá informações sobre novos passeios." :
                     "You'll receive updates about new tours.",
      });
    },
    onError: () => {
      toast({
        title: language === "pl" ? "Błąd" : "Error",
        variant: "destructive",
      });
    },
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    subscribeMutation.mutate({ email, language });
  };

  const handleSocialClick = (platform: string) => {
    const links: Record<string, string> = {
      facebook: "https://www.facebook.com/share/1N4aWKvpfF/?mibextid=wwXIfr",
      instagram: "https://www.instagram.com/lisboabonitatours",
      phone: "tel:+351929361734",
      email: "mailto:lisboabonitatours@gmail.com",
    };
    
    if (links[platform]) {
      window.open(links[platform], platform === 'facebook' || platform === 'instagram' ? '_blank' : undefined);
    }
  };

  const handleQuickLinkClick = (linkLabel: string) => {
    if (linkLabel === t.nav.home) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (linkLabel === t.nav.tours) {
      navigate('/tours');
    } else if (linkLabel === t.nav.about) {
      document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
    } else if (linkLabel === t.nav.contact) {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-black/40 backdrop-blur-md border-t border-white/10" data-testid="footer-main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 mb-8 sm:mb-12">
          <div>
            <h3 className="font-serif text-2xl font-bold mb-4 text-white" data-testid="text-footer-brand">
              Lisboa Bonita Tours
            </h3>
            <p className="text-white/70 mb-6" data-testid="text-footer-tagline">
              {t.footer.tagline}
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => handleSocialClick('facebook')}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all text-white"
                aria-label="Facebook"
                data-testid="link-facebook"
              >
                <Facebook className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleSocialClick('instagram')}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all text-white"
                aria-label="Instagram"
                data-testid="link-instagram"
              >
                <Instagram className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleSocialClick('phone')}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all text-white"
                aria-label="Phone"
                data-testid="link-phone"
              >
                <Phone className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleSocialClick('email')}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all text-white"
                aria-label="Email"
                data-testid="link-email"
              >
                <Mail className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4 text-white" data-testid="text-footer-quick-links">{t.footer.quickLinks}</h4>
            <ul className="space-y-3">
              {[t.nav.home, t.nav.tours, t.nav.about, t.nav.contact].map((link) => (
                <li key={link}>
                  <button 
                    onClick={() => handleQuickLinkClick(link)}
                    className="text-white/70 hover:text-white transition-colors"
                    data-testid={`link-footer-${link.toLowerCase().replace(' ', '-')}`}
                  >
                    {link}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4 text-white" data-testid="text-footer-contact">{t.footer.contact}</h4>
            <ul className="space-y-3 text-white/70">
              <li data-testid="text-footer-phone">+351 929361734</li>
              <li data-testid="text-footer-email">lisboabonitatours@gmail.com</li>
              <li data-testid="text-footer-address">Lisbon, Portugal</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4 text-white" data-testid="text-footer-newsletter">{t.footer.newsletter}</h4>
            <p className="text-white/70 mb-4" data-testid="text-footer-newsletter-description">
              {t.footer.newsletterDesc}
            </p>
            {isSubscribed ? (
              <div className="flex items-center gap-2 text-green-400 py-3">
                <Check className="w-5 h-5" />
                <span>{language === "pl" ? "Zapisano!" : language === "es" ? "¡Suscrito!" : language === "pt" ? "Inscrito!" : "Subscribed!"}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-3">
                <Input
                  type="email"
                  placeholder={t.footer.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                  data-testid="input-newsletter-email"
                />
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={subscribeMutation.isPending}
                  data-testid="button-subscribe"
                >
                  {subscribeMutation.isPending ? "..." : t.footer.subscribe}
                </Button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 text-center text-white/60">
          <p data-testid="text-copyright">
            {t.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
