import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export const ProtectedRoute = ({ children, requiredRole }: any) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/admin/login" replace />;

  if (requiredRole && user.role !== requiredRole)
    return <Navigate to="/" replace />;

  return children;
};
