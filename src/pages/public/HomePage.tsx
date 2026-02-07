import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Star,
  Wifi,
  Tv,
  Wind,
  Sparkles,
  Shield,
  Building,
  Armchair,
  Utensils,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";

import roomOneCondo from "@/assets/room-one-condo.jpg";
import diningCondo from "@/assets/dining-condo.jpg";
import kitchenCondo from "@/assets/kitchen-condo.jpg";

const features = [
  { icon: Wifi, label: "High-Speed WiFi" },
  { icon: Armchair, label: "Dining Area" },
  { icon: Building, label: "City Views" },
  { icon: Tv, label: "Smart TV" },
  { icon: Wind, label: "Air-Conditioned" },
  { icon: Utensils, label: "Fully Equipped Kitchen" },
];

export default function HomePage() {
  // Hero slideshow images
  const homeImages = [roomOneCondo, diningCondo, kitchenCondo];
  const [heroIndex, setHeroIndex] = useState(0);

  // Pricing (edit these values anytime)
  const pricePerNight = 2000; // <-- change to your real rate
  const formattedPrice = `₱${pricePerNight.toLocaleString("en-PH")}`;

  // Auto-rotate hero images (every 5 seconds)
  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroIndex((i) => (i + 1) % homeImages.length);
    }, 5000);

    return () => window.clearInterval(id);
  }, [homeImages.length]);

  const nextHero = () => setHeroIndex((i) => (i + 1) % homeImages.length);
  const prevHero = () =>
    setHeroIndex((i) => (i - 1 + homeImages.length) % homeImages.length);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[70vh] md:h-[85vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={homeImages[heroIndex]}
            alt="Mendoza Spring Residences"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/65 via-foreground/35 to-transparent" />

          {/* Hero nav buttons */}
          <button
            onClick={prevHero}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-background/80 hover:bg-background transition-colors flex items-center justify-center"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={nextHero}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-background/80 hover:bg-background transition-colors flex items-center justify-center"
            aria-label="Next image"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          {/* Hero dots */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {homeImages.map((_, i) => (
              <button
                key={i}
                onClick={() => setHeroIndex(i)}
                className={`h-2.5 w-2.5 rounded-full transition-all ${
                  i === heroIndex
                    ? "bg-primary"
                    : "bg-background/60 hover:bg-background"
                }`}
                aria-label={`Go to image ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl animate-slide-up">
            <div className="flex items-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-5 w-5 fill-primary text-primary" />
              ))}
              <span className="text-primary-foreground/80 text-sm ml-2">
                Exceptional Reviews
              </span>
            </div>

            <h1 className="text-display text-primary-foreground mb-6">
              Welcome to
              <br />
              <span className="text-primary hero-title">
                Mendoza Spring Residences
              </span>
            </h1>

            <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-lg">
              Where modern comfort meets peaceful living.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" asChild className="text-base">
                <Link to="/book">Request Booking</Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                asChild
                className="bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
              >
                <Link to="/room">Explore The Room</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-headline mb-4">Exceptional Amenities</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Every detail has been carefully curated for your comfort and
              convenience.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.label}
                  className="bg-card rounded-lg p-6 text-center shadow-soft hover:shadow-elevated transition-shadow"
                >
                  <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm font-medium">{feature.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-headline mb-6">
                A Breath of Comfort in the
                <br />
                <span className="text-primary">Heart of the City</span>
              </h2>

              <p className="text-muted-foreground mb-6 leading-relaxed">
                Mendoza Spring Residences offers a refreshing escape from the
                busy city life. Designed with comfort, elegance, and nature in
                mind, our spaces provide a calm and secure environment perfect
                for rest, work, and memorable stays.
              </p>

              <ul className="space-y-4">
                {[
                  { icon: Shield, text: "Secure, private accommodation" },
                  { icon: Star, text: "Premium furnishings and linens" },
                  { icon: Sparkles, text: "Immaculately maintained" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.text} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-medium">{item.text}</span>
                    </li>
                  );
                })}
              </ul>

              <Button asChild className="mt-8">
                <Link to="/room">View Room Details</Link>
              </Button>
            </div>

            <div className="relative">
              <div className="aspect-[4/3] rounded-lg overflow-hidden shadow-elevated">
                <img
                  src={roomOneCondo}
                  alt="Condo interior"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="absolute -bottom-6 -left-6 bg-primary text-primary-foreground p-6 rounded-lg shadow-gold">
                <p className="text-3xl font-display font-bold">
                  {formattedPrice}
                </p>
                <p className="text-sm opacity-90">per night</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 gradient-hero text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-headline mb-4 drop-shadow-md">
            Your Relaxing Stay Starts Here
          </h2>

          <p className="max-w-lg mx-auto mb-8 text-white/90 drop-shadow-sm">
            Planning your next visit? Let Mendoza Spring Residences be your home
            away from home. Check availability and reserve your stay in just a
            few clicks.
          </p>

          <Button size="lg" variant="secondary" asChild className="text-base">
            <Link to="/book">Reserve Now</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
