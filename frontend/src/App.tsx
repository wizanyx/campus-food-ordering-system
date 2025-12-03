import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { queryClient } from "@/lib/queryClient";
import Cart from "@/pages/Cart";
import Login from "@/pages/Login";
import Menu from "@/pages/Menu";
import Profile from "@/pages/Profile";

function App() {
  // For now, always assume user is logged in
  // Later: const isLoggedIn = !!localStorage.getItem('access_token');
  const isLoggedIn = true;

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Redirect root based on login status */}
          <Route
            path="/"
            element={
              isLoggedIn ? <Navigate to="/menu" replace /> : <Navigate to="/login" replace />
            }
          />

          <Route path="/login" element={<Login />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/profile" element={<Profile />} />

          {/* 404 - Redirect to menu */}
          <Route path="*" element={<Navigate to="/menu" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
