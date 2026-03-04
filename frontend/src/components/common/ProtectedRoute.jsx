import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { FullPageSpinner } from "./Spinner";

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading } = useAuth();

  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (requireAdmin && !user.roles?.includes("admin"))
    return <Navigate to="/" replace />;

  return children;
}
