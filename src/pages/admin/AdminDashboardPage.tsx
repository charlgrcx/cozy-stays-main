import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CalendarX, Users, Bed, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { parseISO, differenceInDays, isWithinInterval } from "date-fns";

type BookingStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

type BookingRequestLS = {
  id: string;
  createdAt: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  fullName: string;
  email: string;
  phone?: string;
  message?: string;
  nights?: number;
  total?: number;
  status?: BookingStatus;
  adminNote?: string;
};

const BOOKINGS_LS_KEY = "mendoza_bookings";
const MANUAL_BLOCKED_LS_KEY = "mendoza_blocked_dates"; // for manual blocks (maintenance)

function readBookings(): BookingRequestLS[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_LS_KEY);
    const parsed = raw ? (JSON.parse(raw) as BookingRequestLS[]) : [];
    return parsed.map((b) => ({ ...b, status: b.status ?? "PENDING" }));
  } catch {
    return [];
  }
}

type ManualBlockedLS = {
  id: string;
  startDate: string;
  endDate: string;
  reason?: string;
  createdAt: string;
};

function readManualBlocked(): ManualBlockedLS[] {
  try {
    const raw = localStorage.getItem(MANUAL_BLOCKED_LS_KEY);
    return raw ? (JSON.parse(raw) as ManualBlockedLS[]) : [];
  } catch {
    return [];
  }
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingRequestLS[]>([]);
  const [manualBlocked, setManualBlocked] = useState<ManualBlockedLS[]>([]);

  const refresh = () => {
    setBookings(readBookings());
    setManualBlocked(readManualBlocked());
  };

  useEffect(() => {
    refresh();

    // ✅ updates in the same tab (custom event)
    const onCustom = () => refresh();
    window.addEventListener("mendoza_bookings_updated", onCustom);
    window.addEventListener("mendoza_blocked_updated", onCustom);

    // ✅ updates across tabs
    const onStorage = (e: StorageEvent) => {
      if (e.key === BOOKINGS_LS_KEY || e.key === MANUAL_BLOCKED_LS_KEY)
        refresh();
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("mendoza_bookings_updated", onCustom);
      window.removeEventListener("mendoza_blocked_updated", onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const derived = useMemo(() => {
    const pending = bookings.filter((b) => b.status === "PENDING").length;

    // blocked dates = approved bookings + manual blocked periods
    const approved = bookings.filter((b) => b.status === "APPROVED");
    const blockedTotal = approved.length + manualBlocked.length;

    // total guests (this month)
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
    );

    const guestsThisMonth = bookings
      .filter((b) => b.status === "APPROVED")
      .filter((b) => {
        const created = parseISO(b.createdAt);
        return isWithinInterval(created, { start: monthStart, end: monthEnd });
      })
      .reduce((sum, b) => sum + (Number(b.guests) || 0), 0);

    // occupancy rough estimate (last 30 days)
    const last30Start = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const approvedLast30 = approved.filter((b) => {
      const ci = parseISO(b.checkIn);
      const co = parseISO(b.checkOut);
      return co >= last30Start; // overlaps last 30 days
    });

    const occupiedNights = approvedLast30.reduce((sum, b) => {
      const nights = differenceInDays(
        parseISO(b.checkOut),
        parseISO(b.checkIn),
      );
      return sum + Math.max(0, nights);
    }, 0);

    const occupancyRate = Math.min(
      100,
      Math.round((occupiedNights / 30) * 100),
    );

    return { pending, blockedTotal, guestsThisMonth, occupancyRate };
  }, [bookings, manualBlocked]);

  const stats = [
    {
      title: "Pending Bookings",
      value: String(derived.pending),
      icon: CalendarCheck,
      description: "Awaiting review",
      color: "text-warning",
      bg: "bg-warning/10",
    },
    {
      title: "Blocked Dates",
      value: String(derived.blockedTotal),
      icon: CalendarX,
      description: "Approved + manual blocks",
      color: "text-destructive",
      bg: "bg-destructive/10",
    },
    {
      title: "Total Guests",
      value: String(derived.guestsThisMonth),
      icon: Users,
      description: "This month",
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      title: "Occupancy Rate",
      value: `${derived.occupancyRate}%`,
      icon: Bed,
      description: "Last 30 days (estimate)",
      color: "text-primary",
      bg: "bg-primary/10",
    },
  ];

  // keep as UI-only for now
  const recentActivity = [
    {
      id: 1,
      action: "Bookings & blocked dates now synced",
      time: "Just now",
      user: "System",
    },
    {
      id: 2,
      action: "New booking requests appear in Bookings page",
      time: "Live",
      user: "Guests",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-semibold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, {user?.email?.split("@")[0]}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between py-3 border-b last:border-0"
              >
                <div>
                  <p className="font-medium">{activity.action}</p>
                  <p className="text-sm text-muted-foreground">
                    {activity.user}
                  </p>
                </div>
                <span className="text-sm text-muted-foreground">
                  {activity.time}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions (UI only) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="hover:shadow-elevated transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-2">Review Bookings</h3>
            <p className="text-sm text-muted-foreground">
              {derived.pending} pending request
              {derived.pending !== 1 ? "s" : ""} awaiting your review
            </p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-elevated transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-2">Manage Photos</h3>
            <p className="text-sm text-muted-foreground">
              Upload or organize room gallery images
            </p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-elevated transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-2">Block Dates</h3>
            <p className="text-sm text-muted-foreground">
              Add maintenance blocks or approve bookings to block dates
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
