// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import RootLayout from "./layouts/RootLayout";
import Home from "./pages/Home";
import Signin from "./pages/Signin";
import Signup from "./pages/Signup";
import Courses from "./pages/Courses";
import StudentDashboard from "./pages/dashboards/StudentDashboard";
import AdminDashboard from "./pages/dashboards/AdminDashboard";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRedirect from "./components/RoleRedirect";
import NotFound from "./pages/NotFound";
import Info from './pages/Info'; // Changed from 'About' to 'Info'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<RootLayout />}>
          <Route index element={<Home />} />
          <Route path="/signin" element={<Signin />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/info" element={<Info />} /> {/* Now using correct component name */}
          {/* Redirect /dashboard based on role */}
          <Route path="/dashboard" element={<RoleRedirect />} />

          {/* Student Dashboard */}
          <Route element={<ProtectedRoute allowRoles={["student"]} />}>
            <Route path="/dashboard/student" element={<StudentDashboard />} />
          </Route>

          {/* Admin Dashboard */}
          <Route element={<ProtectedRoute allowRoles={["admin"]} />}>
            <Route path="/dashboard/admin" element={<AdminDashboard />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  );
}
