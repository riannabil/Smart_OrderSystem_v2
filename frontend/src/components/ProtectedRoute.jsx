import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const defaultRouteByRole = {
  admin: "/admin/dashboard",
  chef: "/kitchen",
  courier: "/deliveries",
};

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center text-neutral">
        Memuat sesi staf...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={defaultRouteByRole[user.role] || "/login"} replace />;
  }

  return children;
}
