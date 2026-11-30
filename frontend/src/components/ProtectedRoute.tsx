import { Navigate, Outlet } from "react-router-dom";

import { LoaderCircle } from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import "../pages/LoginPage.css";


export default function ProtectedRoute() {
  const {
    isAuthenticated,
    isLoading,
  } = useAuth();


  // Wait until authentication initialization completes
  if (isLoading) {
    return (
      <div className="auth-loading">
        <LoaderCircle
          className="spinner"
          size={32}
        />

        <p>Loading your workspace...</p>
      </div>
    );
  }


  // Redirect unauthenticated users
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }


  // Render the requested protected page
  return <Outlet />;
}