import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function RootLayout() {
  return (
    <div className="min-h-screen bg-neutral-100">
      <Navbar />
      {/* Reduced top padding to tighten space below navbar */}
      <main className="pt-2 md:pt-4 pb-16">
        <Outlet />
      </main>
    </div>
  );
}
