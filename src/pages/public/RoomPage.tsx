import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Wifi,
  Tv,
  Wind,
  Sparkles,
  Utensils,
  ShowerHead,
  Bed,
  Clock,
  Users,
  BanIcon,
  Volume2,
  MapPin,
  ChevronRight,
  ChevronLeft,
  Building,
  Armchair,
} from "lucide-react";
import { useEffect, useState } from "react";
import roomOneCondo from "@/assets/room-one-condo.jpg";
import diningCondo from "@/assets/dining-condo.jpg";
import kitchenCondo from "@/assets/kitchen-condo.jpg";

type RoomData = {
  title: string;
  description: string;
  pricePerNight: number;
  amenities: string; // comma-separated
  rules: string; // newline-separated text block
  locationText: string;
};

const amenities = [
  { icon: Wifi, label: "High-Speed WiFi" },
  { icon: Armchair, label: "Dining Area" },
  { icon: Tv, label: "Smart TV with Netflix" },
  { icon: Wind, label: "Air-Conditioned" },
  { icon: Sparkles, label: "Fresh & Sanitized Unit" },
  { icon: Utensils, label: "Fully Equipped Kitchen" },
  { icon: ShowerHead, label: "Rain Shower with Heater" },
  { icon: Bed, label: "Two Double-sized Bed" },
  { icon: Building, label: "City Views" },
];

const rules = [
  { icon: Clock, text: "Check-in: 2:00 PM / Check-out: 12:00 NN" },
  { icon: Users, text: "Maximum 4 guests" },
  { icon: BanIcon, text: "No smoking anywhere on premises" },
  { icon: Volume2, text: "Observe silence at all times" },
];

// Mock gallery images (in real app, these come from API)
const galleryImages = [
  { id: 1, src: roomOneCondo, alt: "Bedroom" },
  { id: 2, src: diningCondo, alt: "Dining Area" },
  { id: 3, src: kitchenCondo, alt: "Kitchen" },
];

export default function RoomPage() {
  const [roomData, setRoomData] = useState<RoomData | null>(null);

  useEffect(() => {
    const load = () => {
      const raw = localStorage.getItem("mendoza_room");
      if (raw) setRoomData(JSON.parse(raw));
      else setRoomData(null);
    };

    load();

    // if admin saves while you're on public page, this updates it
    const onStorage = (e: StorageEvent) => {
      if (e.key === "mendoza_room") load();
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", load); // also reload when tab is focused

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", load);
    };
  }, []);

  const [currentImage, setCurrentImage] = useState(0);

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % galleryImages.length);
  };

  const prevImage = () => {
    setCurrentImage(
      (prev) => (prev - 1 + galleryImages.length) % galleryImages.length,
    );
  };

  // ✅ Pricing defaults (PHP) – used only if backend/localStorage is empty
  const PRICE_PER_NIGHT = 2000;
  const CLEANING_FEE = 500;

  const formatPHP = (n: number) =>
    new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      maximumFractionDigits: 0,
    }).format(n);

  const displayPricePerNight = roomData?.pricePerNight ?? PRICE_PER_NIGHT;

  return (
    <div>
      {/* Gallery Section */}
      <section className="relative bg-foreground">
        <div className="container mx-auto px-4 py-8 md:py-12">
          {/* Main Gallery */}
          <div className="relative aspect-[16/9] md:aspect-[21/9] rounded-xl overflow-hidden">
            <div className="relative w-full h-full">
              {/* Blurred background layer */}
              <img
                src={galleryImages[currentImage].src}
                alt=""
                className="w-full h-full object-cover blur-xl scale-110 opacity-40"
              />

              {/* Main image layer */}
              <img
                src={galleryImages[currentImage].src}
                alt={galleryImages[currentImage].alt}
                className="absolute inset-0 w-full h-full object-contain"
              />
            </div>

            {/* Navigation Arrows */}
            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-background/90 flex items-center justify-center hover:bg-background transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-background/90 flex items-center justify-center hover:bg-background transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* Counter */}
            <div className="absolute bottom-4 right-4 bg-background/90 px-4 py-2 rounded-full text-sm font-medium">
              {currentImage + 1} / {galleryImages.length}
            </div>
          </div>

          {/* Thumbnail Strip */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {galleryImages.map((image, index) => (
              <button
                key={image.id}
                onClick={() => setCurrentImage(index)}
                className={`flex-shrink-0 w-20 h-14 rounded-md overflow-hidden border-2 transition-all ${
                  index === currentImage
                    ? "border-primary"
                    : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-full object-cover object-center"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Room Details */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-12">
              {/* Title & Description */}
              <div>
                <h1 className="text-display text-3xl md:text-4xl mb-4">
                  {roomData?.title ?? "Mendoza Spring Residences"}
                </h1>

                <p className="text-muted-foreground text-lg leading-relaxed">
                  {roomData?.description ??
                    "Welcome to Mendoza Spring Residences! Our fully furnished units are crafted to give you a cozy yet modern living experience. Whether you're staying for a night or an extended visit, Mendoza Spring Residences ensures you feel right at home."}
                </p>
              </div>

              {/* Amenities */}
              <div>
                <h2 className="text-headline text-2xl mb-6">Amenities</h2>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {roomData?.amenities
                    ? roomData.amenities
                        .split(",")
                        .map((a) => a.trim())
                        .filter(Boolean)
                        .map((a) => (
                          <div
                            key={a}
                            className="p-4 bg-secondary rounded-lg text-sm font-medium"
                          >
                            {a}
                          </div>
                        ))
                    : amenities.map((amenity) => {
                        const Icon = amenity.icon;
                        return (
                          <div
                            key={amenity.label}
                            className="flex items-center gap-3 p-4 bg-secondary rounded-lg"
                          >
                            <Icon className="h-5 w-5 text-primary flex-shrink-0" />
                            <span className="text-sm font-medium">
                              {amenity.label}
                            </span>
                          </div>
                        );
                      })}
                </div>
              </div>

              {/* House Rules */}
              <div>
                <h2 className="text-headline text-2xl mb-6">House Rules</h2>

                <div className="bg-secondary rounded-lg p-6 space-y-4">
                  {roomData?.rules
                    ? roomData.rules
                        .split("\n")
                        .map((line) => line.trim())
                        .filter(Boolean)
                        .map((line, idx) => <p key={idx}>{line}</p>)
                    : rules.map((rule) => {
                        const Icon = rule.icon;
                        return (
                          <div
                            key={rule.text}
                            className="flex items-start gap-3"
                          >
                            <Icon className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                            <span>{rule.text}</span>
                          </div>
                        );
                      })}
                </div>
              </div>

              {/* Location */}
              <div>
                <h2 className="text-headline text-2xl mb-6">Location</h2>

                <div className="flex items-start gap-3 bg-secondary rounded-lg p-6">
                  <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium mb-2">
                      Spring Residences, W Service Rd, Bicutan, Parañaque City
                    </p>
                    <p className="text-muted-foreground">
                      {roomData?.locationText ??
                        "Located near SM Bicutan, Mendoza Spring Residences is just a 2-minute walk to shopping, dining, and everyday essentials. Guests also enjoy a convenient 10–20 minute drive to NAIA Terminal 3 via Skyway, ensuring smooth and effortless travel."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Booking Card */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-card rounded-xl shadow-elevated p-6 border">
                <div className="text-center mb-6">
                  <p className="text-4xl font-display font-bold text-primary">
                    {formatPHP(displayPricePerNight)}
                  </p>
                  <p className="text-muted-foreground">per night</p>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span>Minimum stay</span>
                    <span className="font-medium">2 nights</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Maximum guests</span>
                    <span className="font-medium">4 guests</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Cleaning fee</span>
                    <span className="font-medium">
                      {formatPHP(CLEANING_FEE)} (one-time)
                    </span>
                  </div>
                </div>

                <Button asChild className="w-full" size="lg">
                  <Link to="/book">Request Booking</Link>
                </Button>

                <p className="text-xs text-center text-muted-foreground mt-4">
                  You won't be charged yet. We'll confirm availability first.
                </p>

                <div className="mt-6 pt-6 border-t">
                  <Link
                    to="/availability"
                    className="text-sm text-primary hover:underline flex items-center justify-center gap-1"
                  >
                    Check Availability
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
