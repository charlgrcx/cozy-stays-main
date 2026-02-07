import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save, AlertCircle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const ROOM_STORAGE_KEY = "mendoza_room";

const roomSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().min(1, "Description is required").max(2000),
  pricePerNight: z.coerce.number().min(1, "Price must be positive"),
  amenities: z.string().min(1, "At least one amenity required"),
  rules: z.string().min(1, "Rules are required").max(2000),
  locationText: z.string().min(1, "Location is required").max(500),
});

type RoomFormData = z.infer<typeof roomSchema>;

// Default fallback (used if nothing is saved yet)
const initialRoom: RoomFormData = {
  title: "Mendoza Spring Residences",
  description:
    "Welcome to Mendoza Spring Residences, a meticulously designed sanctuary in the heart of the city. This spacious one-bedroom condo offers the perfect blend of modern luxury and homey comfort.",
  pricePerNight: 2000,
  amenities:
  "High-Speed WiFi, Dining Area, Smart TV with Netflix, Air-Conditioned, Fresh & Sanitized Unit, Fully Equipped Kitchen, Rain Shower with Heater, Two Double-sized Bed, City Views",
  // ✅ newline-separated (RoomPage splits by \n)
  rules:
  "Check-in: 2:00 PM / Check-out: 12:00 NN\nMaximum 4 guests\nNo smoking anywhere on premises\nObserve silence at all times",
  locationText:
    "Located near SM Bicutan, Mendoza Spring Residences is just a 2-minute walk to shopping, dining, and everyday essentials. Guests also enjoy a convenient 10–20 minute drive to NAIA Terminal 3 via Skyway, ensuring smooth and effortless travel.",
};

export default function AdminRoomPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // ✅ Load last saved draft if available (so admin edits persist on refresh)
  const defaultRoom = useMemo<RoomFormData>(() => {
    try {
      const raw =
        typeof window !== "undefined"
          ? localStorage.getItem(ROOM_STORAGE_KEY)
          : null;

      if (!raw) return initialRoom;

      const parsed = JSON.parse(raw) as Partial<RoomFormData>;
      return {
        ...initialRoom,
        ...parsed,
      };
    } catch {
      return initialRoom;
    }
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<RoomFormData>({
    resolver: zodResolver(roomSchema),
    defaultValues: defaultRoom,
  });

  const onSubmit = async (data: RoomFormData) => {
    setIsSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      // ✅ TEMP (UI-only): save to localStorage
      localStorage.setItem(ROOM_STORAGE_KEY, JSON.stringify(data));

      // TODO (MongoDB): Replace the localStorage line above with API call, e.g.:
      // await fetch("/api/admin/room", {
      //   method: "PUT",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(data),
      // });

      await new Promise((resolve) => setTimeout(resolve, 300));
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update room");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-semibold">
          Room Information
        </h1>
        <p className="text-muted-foreground mt-1">
          Edit the room details displayed on the public site
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Room Details</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title">Room Title</Label>
                <Input
                  id="title"
                  {...register("title")}
                  className={cn(errors.title && "border-destructive")}
                />
                {errors.title && (
                  <p className="text-sm text-destructive">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="pricePerNight">Price Per Night (₱)</Label>
                <Input
                  id="pricePerNight"
                  type="number"
                  min={1}
                  {...register("pricePerNight")}
                  className={cn(errors.pricePerNight && "border-destructive")}
                />
                <p className="text-xs text-muted-foreground">
                  Enter amount in Philippine pesos.
                </p>
                {errors.pricePerNight && (
                  <p className="text-sm text-destructive">
                    {errors.pricePerNight.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={5}
                {...register("description")}
                className={cn(errors.description && "border-destructive")}
              />
              {errors.description && (
                <p className="text-sm text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="amenities">Amenities (comma-separated)</Label>
              <Textarea
                id="amenities"
                rows={3}
                placeholder="WiFi, Parking, TV, etc."
                {...register("amenities")}
                className={cn(errors.amenities && "border-destructive")}
              />
              {errors.amenities && (
                <p className="text-sm text-destructive">
                  {errors.amenities.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="rules">House Rules (one per line)</Label>
              <Textarea
                id="rules"
                rows={5}
                placeholder={
                  "Check-in: 3:00 PM / Check-out: 11:00 AM\nMaximum 2 guests\nNo smoking\nQuiet hours: 10 PM - 8 AM"
                }
                {...register("rules")}
                className={cn(errors.rules && "border-destructive")}
              />
              <p className="text-xs text-muted-foreground">
                Tip: Put each rule on a new line so it displays nicely on the
                public page.
              </p>
              {errors.rules && (
                <p className="text-sm text-destructive">
                  {errors.rules.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="locationText">Location Description</Label>
              <Textarea
                id="locationText"
                rows={3}
                {...register("locationText")}
                className={cn(errors.locationText && "border-destructive")}
              />
              {errors.locationText && (
                <p className="text-sm text-destructive">
                  {errors.locationText.message}
                </p>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 p-4 bg-success/10 text-success rounded-lg">
                <CheckCircle className="h-5 w-5 flex-shrink-0" />
                <p>Room information updated successfully!</p>
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
