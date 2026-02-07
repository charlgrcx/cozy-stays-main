import { Outlet, Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, Mail, MapPin } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Facebook } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/room", label: "Our Unit" },
  { href: "/availability", label: "Availability" },
  { href: "/book", label: "Book Now" },
];

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <span className="font-display text-xl md:text-2xl font-semibold text-primary">
                Mendoza Spring Residences
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    location.pathname === link.href
                      ? "text-primary"
                      : "text-muted-foreground",
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* CTA Button - Desktop */}
            <div className="hidden md:block">
              <Button asChild>
                <Link to="/book">Request Booking</Link>
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 -mr-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <nav className="md:hidden py-4 border-t animate-fade-in">
              <div className="flex flex-col space-y-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "text-base font-medium py-2 transition-colors",
                      location.pathname === link.href
                        ? "text-primary"
                        : "text-muted-foreground",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <Button asChild className="w-full mt-2">
                  <Link to="/book" onClick={() => setMobileMenuOpen(false)}>
                    Request Booking
                  </Link>
                </Button>
              </div>
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-white [&_*]:text-white/80">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {/* Brand */}
            <div>
              <h3 className="font-display text-2xl font-semibold text-primary mb-4">
                Mendoza Spring Residences
              </h3>
              <p className="text-white/75 text-sm leading-relaxed">
                A refined condo stay designed for comfort, calm, and
                convenience—perfect for business trips, quick getaways, or
                extended stays.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-sm text-white/75 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-3">
                <li className="flex items-center space-x-3 text-sm text-white/75">
                  <Phone className="h-4 w-4 text-primary" />
                  <span>+63 917 847 4418</span>
                </li>
                <li className="flex items-center space-x-3 text-sm text-white/75">
                  <Facebook className="h-4 w-4 text-primary" />
                  <a
                    href="https://facebook.com/mendozaspringresidences"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Mendoza Spring Residences
                  </a>
                </li>

                <li className="flex items-start space-x-3 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary mt-0.5" />
                  <span>
                    Spring Residences, W Service Rd, Bicutan,
                    <br /> Parañaque City, Philippines
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/15 mt-12 pt-8 text-center text-sm text-white/60">
            <p>
              &copy; {new Date().getFullYear()} Mendoza Spring Residences. All
              rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
