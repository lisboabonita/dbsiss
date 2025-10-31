import { Facebook, Instagram, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Footer() {
  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Newsletter subscription submitted');
  };

  const handleSocialClick = (platform: string) => {
    console.log(`Social link clicked: ${platform}`);
  };

  return (
    <footer className="bg-black/40 backdrop-blur-md border-t border-white/10" data-testid="footer-main">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div>
            <h3 className="font-serif text-2xl font-bold mb-4 text-white" data-testid="text-footer-brand">
              Lisboa Bonita Tours
            </h3>
            <p className="text-white/70 mb-6" data-testid="text-footer-tagline">
              Creating unforgettable experiences and exclusive journeys across Portugal.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => handleSocialClick('facebook')}
                className="p-2 rounded-lg bg-muted hover-elevate transition-all"
                aria-label="Facebook"
                data-testid="link-facebook"
              >
                <Facebook className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleSocialClick('instagram')}
                className="p-2 rounded-lg bg-muted hover-elevate transition-all"
                aria-label="Instagram"
                data-testid="link-instagram"
              >
                <Instagram className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleSocialClick('phone')}
                className="p-2 rounded-lg bg-muted hover-elevate transition-all"
                aria-label="Phone"
                data-testid="link-phone"
              >
                <Phone className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleSocialClick('email')}
                className="p-2 rounded-lg bg-muted hover-elevate transition-all"
                aria-label="Email"
                data-testid="link-email"
              >
                <Mail className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4 text-white" data-testid="text-footer-quick-links">Quick Links</h4>
            <ul className="space-y-3">
              {['Home', 'Tours', 'Private Tours', 'About', 'Contact'].map((link) => (
                <li key={link}>
                  <button 
                    onClick={() => console.log(`Footer link clicked: ${link}`)}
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
            <h4 className="font-semibold text-lg mb-4 text-white" data-testid="text-footer-contact">Contact</h4>
            <ul className="space-y-3 text-white/70">
              <li data-testid="text-footer-phone">+351 965 744 046</li>
              <li data-testid="text-footer-email">booking@deluxetours.pt</li>
              <li data-testid="text-footer-address">Lisbon, Portugal</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4 text-white" data-testid="text-footer-newsletter">Newsletter</h4>
            <p className="text-white/70 mb-4" data-testid="text-footer-newsletter-description">
              Subscribe to receive exclusive offers and travel tips.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <Input
                type="email"
                placeholder="Your email"
                required
                data-testid="input-newsletter-email"
              />
              <Button type="submit" className="w-full" data-testid="button-subscribe">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 text-center text-white/60">
          <p data-testid="text-copyright">
            © 2025 Lisboa Bonita Tours. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}