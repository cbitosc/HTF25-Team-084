// src/components/ProtectedRoute.tsx
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { token } = useAuth();

  // If no token → go to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // If token exists → show page
  return <>{children}</>;
};