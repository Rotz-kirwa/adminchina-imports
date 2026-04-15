import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AdminLayout } from "@/components/AdminLayout";
import { AuthProvider, useAdminAuth } from "@/context/AuthContext";
import DashboardPage from "@/pages/DashboardPage";
import UsersPage from "@/pages/UsersPage";
import PaymentsPage from "@/pages/PaymentsPage";
import OrdersPage from "@/pages/OrdersPage";
import ChatsPage from "@/pages/ChatsPage";
import InventoryPage from "@/pages/InventoryPage";
import AppointmentsPage from "@/pages/AppointmentsPage";
import ReviewsPage from "@/pages/ReviewsPage";
import ReturnsPage from "@/pages/ReturnsPage";
import ReportsPage from "@/pages/ReportsPage";
import ProductsPage from "@/pages/ProductsPage";
import InquiriesPage from "@/pages/InquiriesPage";
import FeaturedGalleryPage from "@/pages/FeaturedGalleryPage";
import TravelRequestsPage from "@/pages/TravelRequestsPage";
import LoginPage from "@/pages/LoginPage";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
      refetchOnWindowFocus: true,
    },
  },
});
const basename = import.meta.env.BASE_URL.endsWith("/")
  ? import.meta.env.BASE_URL.slice(0, -1)
  : import.meta.env.BASE_URL;

function RequireAdmin() {
  const location = useLocation();
  const { user, loading } = useAdminAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">
        Loading admin session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter basename={basename || "/"} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAdmin />}>
              <Route element={<AdminLayout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/payments" element={<PaymentsPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/inventory" element={<InventoryPage />} />
                <Route path="/appointments" element={<AppointmentsPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/returns" element={<ReturnsPage />} />
                <Route path="/inquiries" element={<InquiriesPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/chats" element={<ChatsPage />} />
                <Route path="/featured-gallery" element={<FeaturedGalleryPage />} />
                <Route path="/travel-requests" element={<TravelRequestsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
