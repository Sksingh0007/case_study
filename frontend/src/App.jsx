import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";

import Navbar from "./components/layout/Navbar";
import CartDrawer from "./components/cart/CartDrawer";
import { FullPageSpinner } from "./components/common/Spinner";

import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";

import HomePage from "./pages/user/HomePage";
import ProductDetailPage from "./pages/user/ProductDetailPage";
import OrdersPage from "./pages/user/OrdersPage";
import FavoritesPage from "./pages/user/FavoritesPage";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageTenants from "./pages/admin/ManageTenants";
import ManageUsers from "./pages/admin/ManageUsers";

import TenantDashboard from "./pages/tenant/TenantDashboard";
import ManageProducts from "./pages/tenant/ManageProducts";
import AddEditProduct from "./pages/tenant/AddEditProduct";

function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (requireAdmin && !user.roles?.includes("admin"))
    return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <FullPageSpinner />;

  return (
    <div className="min-h-screen bg-gray-50">
      {user && <Navbar />}

      {user && <CartDrawer />}

      <Routes>
        <Route
          path="/login"
          element={!user ? <LoginPage /> : <Navigate to="/" replace />}
        />
        <Route
          path="/signup"
          element={!user ? <SignupPage /> : <Navigate to="/" replace />}
        />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/product/:id"
          element={
            <ProtectedRoute>
              <ProductDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/favorites"
          element={
            <ProtectedRoute>
              <FavoritesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tenant"
          element={
            <ProtectedRoute>
              <TenantDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/products"
          element={
            <ProtectedRoute>
              <ManageProducts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/products/new"
          element={
            <ProtectedRoute>
              <AddEditProduct />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/products/edit/:id"
          element={
            <ProtectedRoute>
              <AddEditProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/tenants"
          element={
            <ProtectedRoute requireAdmin>
              <ManageTenants />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requireAdmin>
              <ManageUsers />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
