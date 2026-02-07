import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { CalendarX, Plus, Trash2, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type BookingStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

type BookingRequestLS = {
  id: string;
  createdAt: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  fullName: string;
  email: string;
  status?: BookingStatus;
};

type ManualBlockedLS = {
  id: string;
  startDate: string;
  endDate: string;
  reason?: string;
  createdAt: string;
};

const BOOKINGS_LS_KEY = "mendoza_bookings";
const MANUAL_BLOCKED_LS_KEY = "mendoza_blocked_dates";

const blockedDateSchema = z
  .object({
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    reason: z.string().max(200).optional(),
  })
  .refine((data) => {
    if (!data.startDate || !data.endDate) return true;
    return new Date(data.endDate) >= new Date(data.startDate);
  }, {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });

type BlockedDateFormData = z.infer<typeof blockedDateSchema>;

function readBookings(): BookingRequestLS[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_LS_KEY);
    const parsed = raw ? (JSON.parse(raw) as BookingRequestLS[]) : [];
    return parsed.map((b) => ({ ...b, status: b.status ?? "PENDING" }));
  } catch {
    return [];
  }
}

function readManualBlocked(): ManualBlockedLS[] {
  try {
    const raw = localStorage.getItem(MANUAL_BLOCKED_LS_KEY);
    return raw ? (JSON.parse(raw) as ManualBlockedLS[]) : [];
  } catch {
    return [];
  }
}

function writeManualBlocked(items: ManualBlockedLS[]) {
  localStorage.setItem(MANUAL_BLOCKED_LS_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("mendoza_blocked_updated"));
}

export default function AdminBlockedDatesPage() {
  const [bookings, setBookings] = useState<BookingRequestLS[]>([]);
  const [manualBlocked, setManualBlocked] = useState<ManualBlockedLS[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BlockedDateFormData>({
    resolver: zodResolver(blockedDateSchema),
  });

  const refresh = () => {
    setBookings(readBookings());
    setManualBlocked(readManualBlocked());
  };

  useEffect(() => {
    refresh();

    const onCustom = () => refresh();
    window.addEventListener("mendoza_bookings_updated", onCustom);
    window.addEventListener("mendoza_blocked_updated", onCustom);

    const onStorage = (e: StorageEvent) => {
      if (e.key === BOOKINGS_LS_KEY || e.key === MANUAL_BLOCKED_LS_KEY) refresh();
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("mendoza_bookings_updated", onCustom);
      window.removeEventListener("mendoza_blocked_updated", onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const approvedAsBlocked = useMemo(() => {
    return bookings
      .filter((b) => b.status === "APPROVED")
      .map((b) => ({
        id: `booking-${b.id}`,
        startDate: b.checkIn,
        endDate: b.checkOut,
        reason: `Booked - Guest: ${b.fullName}`,
        createdAt: b.createdAt,
        locked: true as const,
      }));
  }, [bookings]);

  const manualAsBlocked = useMemo(() => {
    return manualBlocked.map((m) => ({
      id: `manual-${m.id}`,
      startDate: m.startDate,
      endDate: m.endDate,
      reason: m.reason || "Blocked",
      createdAt: m.createdAt,
      locked: false as const,
    }));
  }, [manualBlocked]);

  const allBlocked = useMemo(() => {
    return [...approvedAsBlocked, ...manualAsBlocked].sort(
      (a, b) => parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime()
    );
  }, [approvedAsBlocked, manualAsBlocked]);

  const onSubmit = async (data: BlockedDateFormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 400));

      const newBlocked: ManualBlockedLS = {
        id: Date.now().toString(),
        startDate: data.startDate,
        endDate: data.endDate,
        reason: data.reason,
        createdAt: new Date().toISOString(),
      };

      const updated = [...manualBlocked, newBlocked];
      setManualBlocked(updated);
      writeManualBlocked(updated);

      setIsDialogOpen(false);
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add blocked dates");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteManual = async (manualId: string) => {
    setDeleting(manualId);
    setError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const updated = manualBlocked.filter((m) => m.id !== manualId);
      setManualBlocked(updated);
      writeManualBlocked(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setDeleting(null);
    }
  };

  const today = format(new Date(), "yyyy-MM-dd");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold">Blocked Dates</h1>
          <p className="text-muted-foreground mt-1">
            Approved bookings auto-block dates. You can also add manual blocks. ({allBlocked.length} total)
          </p>
        </div>

        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Blocked Period
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Blocked Dates List */}
      <div className="space-y-4">
        {allBlocked.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <CalendarX className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">No Blocked Dates</h3>
              <p className="text-muted-foreground mb-4">All dates are currently available for booking</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Blocked Period
              </Button>
            </CardContent>
          </Card>
        ) : (
          allBlocked.map((blocked) => {
            const isManual = blocked.id.startsWith("manual-");
            const manualId = isManual ? blocked.id.replace("manual-", "") : "";

            return (
              <Card key={blocked.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <CalendarX className="h-6 w-6 text-destructive" />
                      </div>
                      <div>
                        <p className="font-semibold">
                          {format(parseISO(blocked.startDate), "MMM d, yyyy")} –{" "}
                          {format(parseISO(blocked.endDate), "MMM d, yyyy")}
                        </p>
                        {blocked.reason && (
                          <p className="text-sm text-muted-foreground">{blocked.reason}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          Added {blocked.createdAt ? format(parseISO(blocked.createdAt), "MMM d, yyyy") : "—"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {isManual ? "Manual block" : "From approved booking"}
                        </p>
                      </div>
                    </div>

                    {/* Only manual blocks can be deleted */}
                    {isManual ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteManual(manualId)}
                        disabled={deleting === manualId}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        {deleting === manualId ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Add Blocked Period Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Blocked Period</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  min={today}
                  {...register("startDate")}
                  className={cn(errors.startDate && "border-destructive")}
                />
                {errors.startDate && (
                  <p className="text-sm text-destructive">{errors.startDate.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  min={today}
                  {...register("endDate")}
                  className={cn(errors.endDate && "border-destructive")}
                />
                {errors.endDate && (
                  <p className="text-sm text-destructive">{errors.endDate.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason (Optional)</Label>
              <Input id="reason" placeholder="e.g., Maintenance, Personal use" {...register("reason")} />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Adding...
                  </>
                ) : (
                  "Add Blocked Period"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
