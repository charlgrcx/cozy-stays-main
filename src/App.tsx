import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";

// Layouts
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { ProtectedRoute } from "@/components/ProtectedRoute";

// Public Pages
import HomePage from "@/pages/public/HomePage";
import RoomPage from "@/pages/public/RoomPage";
import AvailabilityPage from "@/pages/public/AvailabilityPage";
import BookingPage from "@/pages/public/BookingPage";
import ConfirmationPage from "@/pages/public/ConfirmationPage";

// Admin Pages
import AdminLoginPage from "@/pages/admin/AdminLoginPage";
import AdminDashboardPage from "@/pages/admin/AdminDashboardPage";
import AdminRoomPage from "@/pages/admin/AdminRoomPage";
import AdminPhotosPage from "@/pages/admin/AdminPhotosPage";
import AdminBookingsPage from "@/pages/admin/AdminBookingsPage";
import AdminBlockedDatesPage from "@/pages/admin/AdminBlockedDatesPage";
import AdminAuditLogsPage from "@/pages/admin/AdminAuditLogsPage";

import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/room" element={<RoomPage />} />
              <Route path="/availability" element={<AvailabilityPage />} />
              <Route path="/book" element={<BookingPage />} />
              <Route path="/confirmation" element={<ConfirmationPage />} />
            </Route>

            {/* Admin Login (no layout) */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Routes */}
            <Route
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/room" element={<AdminRoomPage />} />
              <Route path="/admin/photos" element={<AdminPhotosPage />} />
              <Route path="/admin/bookings" element={<AdminBookingsPage />} />
              <Route path="/admin/blocked-dates" element={<AdminBlockedDatesPage />} />
              
              <Route
                path="/admin/audit-logs"
                element={
                  <ProtectedRoute requiredRole="ADMIN">
                    <AdminAuditLogsPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
