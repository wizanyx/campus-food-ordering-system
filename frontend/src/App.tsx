import { QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AppShell from "@/components/layout/AppShell";
import RequireAuth from "@/components/layout/RequireAuth";
import { LoadingState } from "@/components/ui/states";
import { Toaster } from "@/components/ui/toaster";
import { homePathFor } from "@/hooks/useAuth";
import { queryClient } from "@/lib/queryClient";
import Cart from "@/pages/Cart";
import Login from "@/pages/Login";
import Menu from "@/pages/Menu";
import NotFound from "@/pages/NotFound";
import OrderDetail from "@/pages/OrderDetail";
import Orders from "@/pages/Orders";
import Profile from "@/pages/Profile";
import Register from "@/pages/Register";
import { useAuthStore } from "@/stores/authStore";

// Staff-only screens are split into their own chunks so students never download them
const WorkerDashboard = lazy(() => import("@/pages/worker/WorkerDashboard"));
const AdminLayout = lazy(() => import("@/pages/admin/AdminLayout"));
const AdminMenu = lazy(() => import("@/pages/admin/AdminMenu"));
const AdminCategories = lazy(() => import("@/pages/admin/AdminCategories"));
const AdminUsers = lazy(() => import("@/pages/admin/AdminUsers"));

function HomeRedirect() {
  const user = useAuthStore((s) => s.user);
  return <Navigate to={homePathFor(user)} replace />;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<RequireAuth />}>
          <Route element={<AppShell />}>
            <Route path="/profile" element={<Profile />} />

            <Route element={<RequireAuth roles={["student"]} />}>
              <Route path="/menu" element={<Menu />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/orders/:orderId" element={<OrderDetail />} />
            </Route>

            <Route element={<RequireAuth roles={["worker", "admin"]} />}>
              <Route path="/worker" element={<WorkerDashboard />} />
            </Route>

            <Route element={<RequireAuth roles={["admin"]} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="menu" replace />} />
                <Route path="menu" element={<AdminMenu />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="users" element={<AdminUsers />} />
              </Route>
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
        <Toaster />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
