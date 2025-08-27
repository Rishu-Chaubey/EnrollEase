import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function RoleRedirect() {
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    async function fetchUserRole() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || !session.user) {
        setIsSignedIn(false);
        setLoading(false);
        return;
      }
      setIsSignedIn(true);

      // Fetch user metadata only when signed in
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) {
        setRole(null);
      } else {
        setRole(user.user_metadata?.role || "student");
      }
      setLoading(false);
    }
    fetchUserRole();
  }, []);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!isSignedIn) return <Navigate to="/signin" replace />;
  if (!role) return <Navigate to="/dashboard/student" replace />;

  return role === "admin"
    ? <Navigate to="/dashboard/admin" replace />
    : <Navigate to="/dashboard/student" replace />;
}
