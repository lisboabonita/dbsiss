import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Moon, Sun } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/lib/LanguageContext";
import { useToursModal } from "@/lib/ToursModalContext";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const { t } = useLanguage();
  const { openToursModal } = useToursModal();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const isDarkMode = document.documentElement.classList.contains('dark');
    setIsDark(isDarkMode);
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    document.documentElement.classList.toggle('dark', newIsDark);
    console.log('Theme toggled:', newIsDark ? 'dark' : 'light');
  };

  const navLinks = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.tours, href: "#tours" },
    { label: t.nav.privateTours, href: "#private" },
    { label: t.nav.about, href: "#about" },
    { label: t.nav.contact, href: "#contact" },
  ];

  const handleNavClick = (href: string, label: string) => {
    setIsMobileMenuOpen(false);
    
    if (label === t.nav.tours) {
      openToursModal();
      return;
    }
    
    if (href === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (href.startsWith('#')) {
      const element = document.getElementById(href.substring(1));
      element?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "backdrop-blur-lg bg-background/80 border-b border-border shadow-sm"
          : "bg-transparent"
      }`}
      data-testid="nav-main"
    >
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center" data-testid="link-logo">
            <h1 
              className={`font-serif text-2xl font-bold transition-colors ${
                isScrolled ? "text-foreground" : "text-white"
              }`}
            >
              Lisboa Bonita Tours
            </h1>
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => handleNavClick(link.href, link.label)}
                className={`font-medium transition-colors hover:text-primary ${
                  isScrolled ? "text-foreground" : "text-white"
                }`}
                data-testid={`link-${link.label.toLowerCase().replace(' ', '-')}`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher isScrolled={isScrolled} />
            
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${
                isScrolled 
                  ? "hover:bg-accent text-foreground" 
                  : "hover:bg-white/10 text-white"
              }`}
              aria-label="Toggle theme"
              data-testid="button-theme-toggle"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <Button
              className="hidden lg:inline-flex"
              data-testid="button-book-now"
              onClick={() => console.log('Book Now clicked')}
            >
              {t.nav.bookNow}
            </Button>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`lg:hidden p-2 rounded-lg transition-colors ${
                isScrolled 
                  ? "hover:bg-accent text-foreground" 
                  : "hover:bg-white/10 text-white"
              }`}
              aria-label="Toggle menu"
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="lg:hidden mt-4 pb-4 space-y-4 backdrop-blur-lg bg-background/95 -mx-6 px-6 pt-4 border-t border-border">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => handleNavClick(link.href, link.label)}
                className="block w-full text-left py-2 font-medium text-foreground hover:text-primary transition-colors"
                data-testid={`mobile-link-${link.label.toLowerCase().replace(' ', '-')}`}
              >
                {link.label}
              </button>
            ))}
            <Button 
              className="w-full" 
              data-testid="button-mobile-book-now"
              onClick={() => console.log('Mobile Book Now clicked')}
            >
              {t.nav.bookNow}
            </Button>
          </div>
        )}
      </div>
    </nav>
  );
}