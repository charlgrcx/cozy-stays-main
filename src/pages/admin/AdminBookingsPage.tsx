import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CalendarCheck,
  Clock,
  Users,
  Mail,
  User as UserIcon,
  Loader2,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

type BookingStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

type BookingRequestLS = {
  id: string; // from BookingPage: crypto.randomUUID()
  createdAt: string; // ISO
  checkIn: string; // yyyy-MM-dd
  checkOut: string; // yyyy-MM-dd
  guests: number;
  fullName: string;
  email: string;
  phone?: string;
  message?: string;
  nights?: number;
  total?: number;

  // admin-managed
  status?: BookingStatus;
  adminNote?: string;
};

const LS_KEY = "mendoza_bookings";

const statusConfig: Record<
  BookingStatus,
  { label: string; variant: "secondary" | "default" | "destructive" | "outline"; icon: any }
> = {
  PENDING: { label: "Pending", variant: "secondary", icon: Clock },
  APPROVED: { label: "Approved", variant: "default", icon: CheckCircle },
  REJECTED: { label: "Rejected", variant: "destructive", icon: XCircle },
  CANCELLED: { label: "Cancelled", variant: "outline", icon: AlertCircle },
};

function readBookings(): BookingRequestLS[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    const parsed = raw ? (JSON.parse(raw) as BookingRequestLS[]) : [];
    // ensure defaults
    return parsed.map((b) => ({
      ...b,
      status: b.status ?? "PENDING",
      adminNote: b.adminNote ?? "",
    }));
  } catch {
    return [];
  }
}

function writeBookings(bookings: BookingRequestLS[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(bookings));
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRequestLS[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [selectedBooking, setSelectedBooking] = useState<BookingRequestLS | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState<BookingStatus>("PENDING");
  const [adminNote, setAdminNote] = useState("");

  // ✅ Load from localStorage on mount
  useEffect(() => {
    setBookings(readBookings());
  }, []);

  // ✅ Optional: auto-refresh if localStorage changes in another tab/window
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === LS_KEY) setBookings(readBookings());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => filter === "all" || b.status === filter);
  }, [bookings, filter]);

  const handleOpenDialog = (booking: BookingRequestLS) => {
    setSelectedBooking(booking);
    setNewStatus(booking.status ?? "PENDING");
    setAdminNote(booking.adminNote ?? "");
  };

  const handleUpdateStatus = async () => {
    if (!selectedBooking) return;

    setIsUpdating(true);
    try {
      // UI-only simulation
      await new Promise((resolve) => setTimeout(resolve, 400));

      const updated = bookings.map((b) =>
        b.id === selectedBooking.id
          ? { ...b, status: newStatus, adminNote }
          : b
      );

      setBookings(updated);
      writeBookings(updated);
      setSelectedBooking(null);
    } finally {
      setIsUpdating(false);
    }
  };

  // ✅ Quick helper button (optional) to refresh list after test submits
  const handleRefresh = () => setBookings(readBookings());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold">Booking Requests</h1>
          <p className="text-muted-foreground mt-1">
            Manage guest booking requests ({filteredBookings.length} total)
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh}>
            Refresh
          </Button>

          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Bookings</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="APPROVED">Approved</SelectItem>
              <SelectItem value="REJECTED">Rejected</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <CalendarCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">No Bookings Found</h3>
              <p className="text-muted-foreground">
                {filter === "all"
                  ? "No booking requests yet"
                  : `No ${filter.toLowerCase()} bookings`}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredBookings.map((booking) => {
            const status = (booking.status ?? "PENDING") as BookingStatus;
            const config = statusConfig[status];
            const StatusIcon = config.icon;

            return (
              <Card key={booking.id}>
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Badge variant={config.variant} className="gap-1">
                          <StatusIcon className="h-3 w-3" />
                          {config.label}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          Submitted{" "}
                          {booking.createdAt
                            ? format(parseISO(booking.createdAt), "MMM d, yyyy")
                            : "—"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <UserIcon className="h-4 w-4 text-primary" />
                        <span className="font-semibold">{booking.fullName}</span>
                      </div>

                      <div className="grid sm:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {format(parseISO(booking.checkIn), "MMM d")} –{" "}
                            {format(parseISO(booking.checkOut), "MMM d, yyyy")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {booking.guests} guest{booking.guests !== 1 ? "s" : ""}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="truncate">{booking.email}</span>
                        </div>
                      </div>

                      {booking.message && (
                        <p className="text-sm text-muted-foreground bg-secondary p-3 rounded">
                          “{booking.message}”
                        </p>
                      )}

                      {booking.adminNote && (
                        <p className="text-sm text-primary bg-primary/10 p-3 rounded">
                          <strong>Note:</strong> {booking.adminNote}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2 lg:flex-col">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenDialog(booking)}
                      >
                        Update Status
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(`mailto:${booking.email}`)}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Email
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Update Status Dialog */}
      <Dialog open={!!selectedBooking} onOpenChange={() => setSelectedBooking(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Booking Status</DialogTitle>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-4 py-4">
              <div className="bg-secondary p-4 rounded-lg">
                <p className="font-medium">{selectedBooking.fullName}</p>
                <p className="text-sm text-muted-foreground">
                  {format(parseISO(selectedBooking.checkIn), "MMM d")} –{" "}
                  {format(parseISO(selectedBooking.checkOut), "MMM d, yyyy")}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={newStatus}
                  onValueChange={(v) => setNewStatus(v as BookingStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="APPROVED">Approved</SelectItem>
                    <SelectItem value="REJECTED">Rejected</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Admin Note (Optional)</label>
                <Textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Add a note about this booking..."
                  rows={3}
                />
              </div>

              {newStatus === "APPROVED" && (
                <div className="bg-success/10 text-success p-3 rounded text-sm">
                  <strong>Note:</strong> Approving will automatically block these dates.
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedBooking(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateStatus} disabled={isUpdating}>
              {isUpdating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Updating...
                </>
              ) : (
                "Update Status"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
