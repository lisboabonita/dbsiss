import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Moon, Sun, Home, Map, Users, Info, Phone, Sparkles, ChevronDown, Mail, MapPin, Facebook, Instagram } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/lib/LanguageContext";
import { useToursModal } from "@/lib/ToursModalContext";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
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

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => setIsMenuVisible(true), 10);
    } else {
      setIsMenuVisible(false);
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    document.documentElement.classList.toggle('dark', newIsDark);
  };

  const navLinks = [
    { label: t.nav.home, href: "/", icon: Home, expandable: false },
    { label: t.nav.tours, href: "#tours", icon: Map, expandable: false },
    { label: t.nav.privateTours, href: "#private", icon: Users, expandable: false },
    { label: t.nav.about, href: "#about", icon: Info, expandable: true, type: "about" },
    { label: t.nav.contact, href: "#contact", icon: Phone, expandable: true, type: "contact" },
  ];

  const handleNavClick = (href: string, label: string) => {
    closeMobileMenu();
    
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

  const closeMobileMenu = () => {
    setIsMenuVisible(false);
    setExpandedSection(null);
    setTimeout(() => setIsMobileMenuOpen(false), 300);
  };

  const toggleSection = (type: string) => {
    setExpandedSection(expandedSection === type ? null : type);
  };

  return (
    <>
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
                onClick={() => window.open('mailto:lisboabonitatours@gmail.com?subject=Rezerwacja', '_blank')}
              >
                {t.nav.bookNow}
              </Button>

              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className={`lg:hidden p-2 rounded-lg transition-colors ${
                  isScrolled 
                    ? "hover:bg-accent text-foreground" 
                    : "hover:bg-white/10 text-white"
                }`}
                aria-label="Toggle menu"
                data-testid="button-mobile-menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Sliding Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden" data-testid="mobile-menu-overlay">
          {/* Backdrop */}
          <div 
            className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isMenuVisible ? 'opacity-100' : 'opacity-0'}`}
            onClick={closeMobileMenu}
          />
          
          {/* Sliding Panel */}
          <div 
            className={`absolute top-0 right-0 h-full w-[85%] max-w-[320px] transform transition-transform duration-300 ease-out ${isMenuVisible ? 'translate-x-0' : 'translate-x-full'}`}
          >
            {/* Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950">
              {/* Decorative Elements */}
              <div className="absolute top-20 right-0 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl" />
              <div className="absolute bottom-1/3 left-0 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl" />
              <div className="absolute bottom-20 right-10 w-24 h-24 bg-cyan-500/15 rounded-full blur-2xl" />
            </div>

            {/* Content */}
            <div className="relative h-full flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-gradient-to-br from-blue-500 to-purple-600">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-serif text-lg text-white">Menu</span>
                </div>
                <button
                  onClick={closeMobileMenu}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  aria-label="Close menu"
                  data-testid="button-close-mobile-menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="flex-1 p-6 space-y-2 overflow-y-auto">
                {navLinks.map((link, index) => {
                  const Icon = link.icon;
                  const isExpanded = link.expandable && expandedSection === link.type;
                  
                  if (link.expandable) {
                    return (
                      <div key={link.href} className="space-y-2">
                        <button
                          onClick={() => toggleSection(link.type!)}
                          className={`group w-full flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${
                            isExpanded 
                              ? 'bg-white/10 border-white/20' 
                              : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                          }`}
                          data-testid={`mobile-link-${link.label.toLowerCase().replace(' ', '-')}`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`p-2 rounded-lg transition-all duration-300 ${
                              isExpanded 
                                ? 'bg-gradient-to-br from-blue-500/50 to-purple-500/50' 
                                : 'bg-white/10 group-hover:bg-gradient-to-br group-hover:from-blue-500/50 group-hover:to-purple-500/50'
                            }`}>
                              <Icon className={`w-5 h-5 transition-colors ${isExpanded ? 'text-white' : 'text-white/70 group-hover:text-white'}`} />
                            </div>
                            <span className={`font-medium transition-colors ${isExpanded ? 'text-white' : 'text-white/80 group-hover:text-white'}`}>
                              {link.label}
                            </span>
                          </div>
                          <ChevronDown className={`w-5 h-5 text-white/50 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>
                        
                        {/* Expanded Content */}
                        <div className={`overflow-hidden transition-all duration-300 ${isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                          {link.type === 'about' && (
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10 ml-4 space-y-3">
                              <p className="text-white/70 text-sm leading-relaxed">
                                {t.about.description.substring(0, 200)}...
                              </p>
                              <div className="flex gap-2 flex-wrap">
                                <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs">{t.about.toursCount}</span>
                                <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs">{t.about.rating}</span>
                              </div>
                            </div>
                          )}
                          
                          {link.type === 'contact' && (
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10 ml-4 space-y-3">
                              <a 
                                href="tel:+351929361734" 
                                className="flex items-center gap-3 text-white/70 hover:text-white transition-colors"
                              >
                                <Phone className="w-4 h-4 text-green-400" />
                                <span className="text-sm">+351 929 361 734</span>
                              </a>
                              <a 
                                href="mailto:lisboabonitatours@gmail.com" 
                                className="flex items-center gap-3 text-white/70 hover:text-white transition-colors"
                              >
                                <Mail className="w-4 h-4 text-blue-400" />
                                <span className="text-sm">lisboabonitatours@gmail.com</span>
                              </a>
                              <a 
                                href="https://www.facebook.com/share/1N4aWKvpfF/?mibextid=wwXIfr" 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 text-white/70 hover:text-white transition-colors"
                              >
                                <Facebook className="w-4 h-4 text-blue-500" />
                                <span className="text-sm">Facebook</span>
                              </a>
                              <a 
                                href="https://www.instagram.com/lisboabonitatours" 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 text-white/70 hover:text-white transition-colors"
                              >
                                <Instagram className="w-4 h-4 text-pink-400" />
                                <span className="text-sm">Instagram</span>
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }
                  
                  return (
                    <button
                      key={link.href}
                      onClick={() => handleNavClick(link.href, link.label)}
                      className="group w-full flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300"
                      data-testid={`mobile-link-${link.label.toLowerCase().replace(' ', '-')}`}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="p-2 rounded-lg bg-white/10 group-hover:bg-gradient-to-br group-hover:from-blue-500/50 group-hover:to-purple-500/50 transition-all duration-300">
                        <Icon className="w-5 h-5 text-white/70 group-hover:text-white transition-colors" />
                      </div>
                      <span className="text-white/80 font-medium group-hover:text-white transition-colors">
                        {link.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Book Now Button */}
              <div className="p-6 border-t border-white/10">
                <Button 
                  size="lg"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white border-0 shadow-lg shadow-purple-500/25"
                  data-testid="button-mobile-book-now"
                  onClick={() => {
                    closeMobileMenu();
                    window.open('mailto:lisboabonitatours@gmail.com?subject=Rezerwacja', '_blank');
                  }}
                >
                  {t.nav.bookNow}
                </Button>
                
                {/* Footer */}
                <p className="text-center text-white/30 text-xs mt-4">Lisboa Bonita Tours</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}