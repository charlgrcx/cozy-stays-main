import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, addDays, differenceInDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Calendar,
  Users,
  Mail,
  Phone,
  User,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const bookingSchema = z
  .object({
    checkIn: z.string().min(1, "Check-in date is required"),
    checkOut: z.string().min(1, "Check-out date is required"),
    guests: z.coerce
      .number()
      .min(1, "At least 1 guest required")
      .max(10, "Maximum 4 guests"),
    fullName: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be less than 100 characters"),
    email: z
      .string()
      .email("Invalid email address")
      .max(255, "Email must be less than 255 characters"),
    phone: z
      .string()
      .min(10, "Phone must be at least 10 digits")
      .max(20, "Phone must be less than 20 characters"),
    message: z
      .string()
      .max(1000, "Message must be less than 1000 characters")
      .optional(),
  })
  .refine(
    (data) => {
      if (!data.checkIn || !data.checkOut) return true;
      return new Date(data.checkOut) > new Date(data.checkIn);
    },
    {
      message: "Check-out must be after check-in",
      path: ["checkOut"],
    },
  );

type BookingFormData = z.infer<typeof bookingSchema>;

// ✅ PHP pricing (match RoomPage)
const PRICE_PER_NIGHT = 2000;
const CLEANING_FEE = 500;

// ✅ PHP formatter
const formatPHP = (n: number) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(n);

export default function BookingPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      checkIn: format(addDays(new Date(), 1), "yyyy-MM-dd"),
      checkOut: format(addDays(new Date(), 3), "yyyy-MM-dd"),
      guests: 2,
    },
  });

  const checkIn = watch("checkIn");
  const checkOut = watch("checkOut");

  const nights =
    checkIn && checkOut
      ? Math.max(0, differenceInDays(new Date(checkOut), new Date(checkIn)))
      : 0;

  const subtotal = nights * PRICE_PER_NIGHT;
  const total = subtotal + CLEANING_FEE;

  const onSubmit = async (data: BookingFormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 500));

      const existing = JSON.parse(
        localStorage.getItem("mendoza_bookings") || "[]",
      );

      const newBooking = {
        id: Date.now().toString(), // ✅ FIXED (no crypto.randomUUID)
        createdAt: new Date().toISOString(),
        checkIn: data.checkIn,
        checkOut: data.checkOut,
        guests: data.guests,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        message: data.message || "",
        nights,
        total,
        status: "PENDING",
        adminNote: "",
      };

      localStorage.setItem(
        "mendoza_bookings",
        JSON.stringify([newBooking, ...existing]),
      );

      navigate("/confirmation", {
        state: {
          checkIn: data.checkIn,
          checkOut: data.checkOut,
          guests: data.guests,
          fullName: data.fullName,
          email: data.email,
          total,
          nights,
        },
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit booking request",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const today = format(new Date(), "yyyy-MM-dd");

  return (
    <div className="py-12 md:py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-display text-3xl md:text-4xl mb-4">
            Request Your Stay
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Fill out the form below to request a booking. We'll review your
            request and get back to you within 24 hours.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="bg-card rounded-xl shadow-elevated border p-6 md:p-8 space-y-6"
            >
              {/* Date Selection */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="checkIn" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    Check-in Date
                  </Label>
                  <Input
                    id="checkIn"
                    type="date"
                    min={today}
                    {...register("checkIn")}
                    className={cn(errors.checkIn && "border-destructive")}
                  />
                  {errors.checkIn && (
                    <p className="text-sm text-destructive">
                      {errors.checkIn.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="checkOut" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    Check-out Date
                  </Label>
                  <Input
                    id="checkOut"
                    type="date"
                    min={checkIn || today}
                    {...register("checkOut")}
                    className={cn(errors.checkOut && "border-destructive")}
                  />
                  {errors.checkOut && (
                    <p className="text-sm text-destructive">
                      {errors.checkOut.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Guests */}
              <div className="space-y-2">
                <Label htmlFor="guests" className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Number of Guests
                </Label>
                <Input
                  id="guests"
                  type="number"
                  min={1}
                  max={10}
                  {...register("guests")}
                  className={cn(
                    errors.guests && "border-destructive",
                    "max-w-32",
                  )}
                />
                {errors.guests && (
                  <p className="text-sm text-destructive">
                    {errors.guests.message}
                  </p>
                )}
              </div>

              <hr className="border-border" />

              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="font-semibold">Contact Information</h3>

                <div className="space-y-2">
                  <Label htmlFor="fullName" className="flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    Full Name
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="John Doe"
                    {...register("fullName")}
                    className={cn(errors.fullName && "border-destructive")}
                  />
                  {errors.fullName && (
                    <p className="text-sm text-destructive">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-primary" />
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      {...register("email")}
                      className={cn(errors.email && "border-destructive")}
                    />
                    {errors.email && (
                      <p className="text-sm text-destructive">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-primary" />
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+63 9XX XXX XXXX"
                      {...register("phone")}
                      className={cn(errors.phone && "border-destructive")}
                    />
                    {errors.phone && (
                      <p className="text-sm text-destructive">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message (Optional)</Label>
                  <Textarea
                    id="message"
                    placeholder="Any special requests or questions..."
                    rows={4}
                    {...register("message")}
                    className={cn(errors.message && "border-destructive")}
                  />
                  {errors.message && (
                    <p className="text-sm text-destructive">
                      {errors.message.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    Submitting...
                  </>
                ) : (
                  "Submit Booking Request"
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                By submitting, you agree to our booking terms and conditions.
                You won't be charged until your booking is confirmed.
              </p>
            </form>
          </div>

          {/* Price Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-card rounded-xl shadow-elevated border p-6">
              <h3 className="font-semibold mb-4">Price Summary</h3>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {formatPHP(PRICE_PER_NIGHT)} × {nights} night
                    {nights !== 1 ? "s" : ""}
                  </span>
                  <span>{formatPHP(subtotal)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cleaning fee</span>
                  <span>{formatPHP(CLEANING_FEE)}</span>
                </div>

                <hr className="border-border" />

                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-primary">{formatPHP(total)}</span>
                </div>
              </div>

              <p className="text-xs text-muted-foreground mt-4">
                Final price may vary based on availability and any special
                requirements.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
