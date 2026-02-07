import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Calendar, Info } from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isWithinInterval,
  parseISO,
  startOfWeek,
  endOfWeek,
} from 'date-fns';
import { cn } from '@/lib/utils';
import type { BlockedDate } from '@/types';

// Mock blocked dates (in real app, these come from API)
const mockBlockedDates: BlockedDate[] = [
  {
    _id: '1',
    startDate: '2026-02-10',
    endDate: '2026-02-15',
    reason: 'Booked',
    createdAt: '2026-01-01',
  },
  {
    _id: '2',
    startDate: '2026-02-20',
    endDate: '2026-02-25',
    reason: 'Maintenance',
    createdAt: '2026-01-01',
  },
  {
    _id: '3',
    startDate: '2026-03-05',
    endDate: '2026-03-10',
    reason: 'Booked',
    createdAt: '2026-01-01',
  },
];

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function AvailabilityPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const blockedDates = mockBlockedDates;

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);

    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentMonth]);

  const isDateBlocked = (date: Date) => {
    return blockedDates.some((blocked) => {
      const start = parseISO(blocked.startDate);
      const end = parseISO(blocked.endDate);
      return isWithinInterval(date, { start, end });
    });
  };

  const getBlockedReason = (date: Date) => {
    const blocked = blockedDates.find((b) => {
      const start = parseISO(b.startDate);
      const end = parseISO(b.endDate);
      return isWithinInterval(date, { start, end });
    });
    return blocked?.reason;
  };

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const today = new Date();

  return (
    <div className="py-12 md:py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-display text-3xl md:text-4xl mb-4">
            Check Availability
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            View our booking calendar to see available dates. Blocked dates are
            shown in red.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-6 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-card border" />
            <span className="text-sm">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-destructive/20" />
            <span className="text-sm">Unavailable</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-primary" />
            <span className="text-sm">Today</span>
          </div>
        </div>

        {/* Calendar */}
        <div className="bg-card rounded-xl shadow-elevated border p-6 md:p-8">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={prevMonth}
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="text-xl font-display font-semibold">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <button
              onClick={nextMonth}
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Week Days Header */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center text-sm font-medium text-muted-foreground py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day) => {
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isToday = isSameDay(day, today);
              const blocked = isDateBlocked(day);
              const reason = blocked ? getBlockedReason(day) : null;

              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    'aspect-square flex items-center justify-center rounded-lg text-sm relative group',
                    !isCurrentMonth && 'opacity-30',
                    isToday && !blocked && 'bg-primary text-primary-foreground font-semibold',
                    blocked && 'bg-destructive/20 text-destructive',
                    !blocked && !isToday && isCurrentMonth && 'hover:bg-secondary'
                  )}
                >
                  {format(day, 'd')}
                  
                  {/* Tooltip for blocked dates */}
                  {blocked && reason && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-foreground text-background text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                      {reason}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Blocked Periods List */}
        <div className="mt-8 bg-secondary rounded-xl p-6">
          <h3 className="font-semibold flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5 text-primary" />
            Upcoming Blocked Periods
          </h3>
          
          {blockedDates.length === 0 ? (
            <p className="text-muted-foreground">
              No blocked dates at this time. All dates are available!
            </p>
          ) : (
            <ul className="space-y-3">
              {blockedDates
                .filter((b) => parseISO(b.endDate) >= today)
                .sort((a, b) => parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime())
                .map((blocked) => (
                  <li
                    key={blocked._id}
                    className="flex items-center justify-between bg-card rounded-lg px-4 py-3"
                  >
                    <div>
                      <p className="font-medium">
                        {format(parseISO(blocked.startDate), 'MMM d')} -{' '}
                        {format(parseISO(blocked.endDate), 'MMM d, yyyy')}
                      </p>
                      {blocked.reason && (
                        <p className="text-sm text-muted-foreground">
                          {blocked.reason}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-primary/5 border border-primary/20 rounded-xl p-6">
          <div className="flex gap-4">
            <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-2">Booking Information</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Availability shown is updated in real-time. When you submit a
                booking request, we'll verify availability and respond within
                24 hours.
              </p>
              <Button asChild>
                <Link to="/book">Request Booking</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
