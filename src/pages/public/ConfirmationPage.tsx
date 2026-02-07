import { useLocation, Navigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle, Calendar, Users, Mail, ArrowRight } from "lucide-react";
import { format, parseISO } from "date-fns";

interface ConfirmationState {
  checkIn: string;
  checkOut: string;
  guests: number;
  fullName: string;
  email: string;
  total: number;
  nights: number;
}

// ✅ PHP formatter
const formatPHP = (n: number) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(n);

export default function ConfirmationPage() {
  const location = useLocation();
  const state = location.state as ConfirmationState | null;

  if (!state) {
    return <Navigate to="/book" replace />;
  }

  return (
    <div className="py-12 md:py-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-card rounded-xl shadow-elevated border p-8 md:p-12 text-center">
          {/* Success Icon */}
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-success/10 flex items-center justify-center">
            <CheckCircle className="h-10 w-10 text-success" />
          </div>

          {/* Title */}
          <h1 className="text-display text-2xl md:text-3xl mb-4">
            Booking Request Received!
          </h1>
          <p className="text-muted-foreground mb-8">
            Thank you, {state.fullName.split(" ")[0]}! We&apos;ve received your
            booking request and will review it shortly.
          </p>

          {/* Booking Summary */}
          <div className="bg-secondary rounded-lg p-6 text-left mb-8">
            <h2 className="font-semibold mb-4 text-center">Booking Summary</h2>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Dates</p>
                  <p className="font-medium">
                    {format(parseISO(state.checkIn), "MMM d, yyyy")} –{" "}
                    {format(parseISO(state.checkOut), "MMM d, yyyy")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    ({state.nights} night{state.nights !== 1 ? "s" : ""})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Guests</p>
                  <p className="font-medium">
                    {state.guests} guest{state.guests !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    Confirmation sent to
                  </p>
                  <p className="font-medium">{state.email}</p>
                </div>
              </div>

              <hr className="border-border" />

              <div className="flex justify-between font-semibold">
                <span>Estimated Total</span>
                <span className="text-primary">{formatPHP(state.total)}</span>
              </div>
            </div>
          </div>

          {/* What's Next */}
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-6 text-left mb-8">
            <h3 className="font-semibold mb-3">What happens next?</h3>
            <ol className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="font-semibold text-primary">1.</span>
                We&apos;ll review your booking request within 24 hours.
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold text-primary">2.</span>
                You&apos;ll receive an email with our decision and next steps.
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold text-primary">3.</span>
                If approved, we&apos;ll send payment and check-in instructions.
              </li>
            </ol>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild variant="outline">
              <Link to="/">Return to Home</Link>
            </Button>
            <Button asChild>
              <Link to="/room">
                View Room Details
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
