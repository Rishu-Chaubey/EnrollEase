// src/routes/ProtectedRoute.jsx
import React, { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function ProtectedRoute({ allowRoles }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const location = useLocation();

  useEffect(() => {
    let mounted = true;

    async function init() {
      const { data, error } = await supabase.auth.getUser();
      if (!mounted) return;
      if (error) {
        console.error("Error fetching user:", error.message);
        setUser(null);
      } else {
        setUser(data?.user ?? null);
      }
      setLoading(false);
    }

    init();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe?.();
    };
  }, []);

  // Show a tiny placeholder to avoid double renders/flicker
  if (loading) return <div className="p-8 text-center">Loading...</div>;

  // Not authenticated -> push to signin preserving intended path
  if (!user) {
    return <Navigate to="/signin" replace state={{ from: location }} />;
  }

  const role = (user.user_metadata?.role || "").toLowerCase();

  // If specific roles are required and the current user's role is not allowed:
  if (Array.isArray(allowRoles) && allowRoles.length > 0 && !allowRoles.includes(role)) {
    // Optional: send users to their own dashboards if they hit a forbidden route
    if (role === "admin") return <Navigate to="/dashboard/admin" replace />;
    if (role === "student") return <Navigate to="/dashboard/student" replace />;
    // Fallback
    return <Navigate to="/" replace />;
  }

  // Allowed -> render nested route
  return <Outlet />;
}
