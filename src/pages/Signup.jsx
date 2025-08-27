import React, { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "../supabaseClient"; // Adjust path as needed

/* ---------- Animations ---------- */
const cardIn = {
  initial: { opacity: 0, y: 24, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: "easeOut" } },
};
const staggerContainer = { animate: { transition: { staggerChildren: 0.08 } } };
const itemIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

/* ---------- Small pool to vary right hero caption each load ---------- */
const heroCaptions = {
  student: [
    { title: "Start your journey", sub: "Enroll in minutes and track your progress effortlessly." },
    { title: "Learn with clarity", sub: "All courses, deadlines, and resources in one place." },
  ],
  admin: [
    { title: "Set up your academy", sub: "Create courses, manage capacity, and view enrollments." },
    { title: "Teach at scale", sub: "Streamline seat management and announcements." },
  ],
};

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState("student"); // 'student' | 'admin'
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    adminCode: "", // only when role==='admin'
  });
  const [error, setError] = useState("");

  const validateEmail = (v) => /^\S+@\S+\.\S+$/.test(v);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) return setError("Please enter your full name.");
    if (!validateEmail(form.email)) return setError("Enter a valid email address.");
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    if (role === "admin" && !form.adminCode.trim()) return setError("Enter a valid admin access code.");

    try {
      // Signup with Supabase and include role and adminCode in user metadata
      const { data, error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            role,
            ...(role === "admin" ? { admin_code: form.adminCode } : {}),
            full_name: form.name,
          },
        },
      });

      if (error) {
        setError(error.message);
        return;
      }

      if (data.user) {
        // Optional: insert profile info into a separate table if you want more complex profile management

        // After signup, redirect based on role
        if (role === "admin") {
          navigate("/dashboard/admin");
        } else {
          navigate("/dashboard/student");
        }
      }
    } catch (ex) {
      setError("Failed to sign up. Please try again.");
    }
  };

  // Randomize the right hero caption each time role changes/mounts
  const hero = useMemo(() => pickRandom(heroCaptions[role]), [role]);

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center px-4 py-8">
      <motion.div
        variants={cardIn}
        initial="initial"
        animate="animate"
        className="w-full max-w-6xl rounded-[24px] bg-white shadow-[0_20px_60px_-20px_rgba(0,0,0,0.25)] border border-neutral-100 overflow-hidden grid grid-cols-1 md:grid-cols-2"
      >
        {/* Left: Form */}
        <motion.div variants={staggerContainer} initial="initial" animate="animate" className="px-7 sm:px-10 md:px-12 py-10 md:py-12">
          {/* Brand */}
          <motion.div variants={itemIn} className="flex items-center gap-2 mb-8">
            <div className="h-5 w-5 grid grid-cols-2 grid-rows-2 gap-0.5">
              <span className="block rounded bg-indigo-600" />
              <span className="block rounded bg-indigo-300" />
              <span className="block rounded bg-indigo-300" />
              <span className="block rounded bg-indigo-600" />
            </div>
            <span className="font-semibold text-neutral-900 tracking-tight">EnrollEase</span>
          </motion.div>

          <motion.p variants={itemIn} className="text-xs font-semibold text-neutral-500 tracking-wide">
            ACCOUNT
          </motion.p>
          <motion.h1 variants={itemIn} className="text-[28px] md:text-[32px] font-bold tracking-tight text-neutral-900 mt-2">
            Create your account
          </motion.h1>

          {/* Role selector + contextual hint */}
          <motion.div variants={itemIn} className="mt-3">
            <div className="inline-flex rounded-xl border border-neutral-200 bg-neutral-50 p-1">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  role === "student" ? "bg-white text-neutral-900 shadow" : "text-neutral-600 hover:text-neutral-800"
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => setRole("admin")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  role === "admin" ? "bg-white text-neutral-900 shadow" : "text-neutral-600 hover:text-neutral-800"
                }`}
              >
                Admin
              </button>
            </div>
            <p className="text-neutral-600 mt-3">{role === "student" ? "Students can browse courses, enroll instantly, and track progress." : "Admins can create courses, manage capacity, and view enrollment analytics."}</p>
          </motion.div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <motion.div variants={itemIn}>
              <label htmlFor="name" className="block text-sm font-medium text-neutral-700 mb-1">
                {role === "student" ? "Full name" : "Admin name"}
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder={role === "student" ? "Alex Johnson" : "Prof. Priya Sharma"}
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-[15px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </motion.div>

            <motion.div variants={itemIn}>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1">
                {role === "student" ? "Email address" : "Institution email"}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder={role === "student" ? "you@example.com" : "you@university.edu"}
                value={form.email}
                onChange={handleChange}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-[15px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </motion.div>

            {role === "admin" && (
              <motion.div variants={itemIn}>
                <label htmlFor="adminCode" className="block text-sm font-medium text-neutral-700 mb-1">
                  Admin access code
                </label>
                <input
                  id="adminCode"
                  name="adminCode"
                  type="text"
                  placeholder="Enter provided access code"
                  value={form.adminCode}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-[15px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
                <p className="text-xs text-neutral-500 mt-1">
                  Only staff with a valid code can create admin accounts.
                </p>
              </motion.div>
            )}

            <motion.div variants={itemIn} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-1">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-[15px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>
              <div>
                <label htmlFor="confirm" className="block text-sm font-medium text-neutral-700 mb-1">
                  Confirm password
                </label>
                <input
                  id="confirm"
                  name="confirm"
                  type="password"
                  placeholder="••••••••"
                  value={form.confirm}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-[15px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>
            </motion.div>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="text-sm text-red-600"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              variants={itemIn}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              type="submit"
              className="w-full rounded-2xl bg-indigo-600 text-white font-semibold py-3 hover:bg-indigo-700 transition shadow-sm"
            >
              Create account
            </motion.button>
          </form>

          <motion.div variants={itemIn} className="mt-6 text-sm flex items-center justify-between">
            <span className="text-neutral-500">Already have an account?</span>
            <Link to="/signin" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Sign in
            </Link>
          </motion.div>
        </motion.div>

        {/* Right: Distinct, full-height column with hero + cards + illustration */}
        <div className="relative bg-gradient-to-b from-violet-50 to-white overflow-hidden flex flex-col">
          {/* Hero banner */}
          <div className="relative h-48 md:h-56">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-violet-200 via-indigo-200 to-white"
              initial={{ opacity: 0.9 }}
              animate={{ opacity: [0.85, 0.95, 0.85] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <div
              className="absolute inset-0 opacity-[0.45] pointer-events-none"
              style={{
                backgroundImage: "radial-gradient(rgba(0,0,0,0.05) 1px, transparent 1px)",
                backgroundSize: "16px 16px",
              }}
            />
            <div className="absolute inset-0 flex flex-col items-start justify-end p-6">
              <div className="bg-white/85 backdrop-blur rounded-xl border border-neutral-100 shadow-sm px-4 py-3">
                <p className="text-sm font-semibold text-neutral-800">{hero.title}</p>
                <p className="text-xs text-neutral-600">{hero.sub}</p>
              </div>
            </div>
          </div>

          {/* Middle: Benefits + Getting started */}
          <div className="grid grid-cols-1 gap-4 p-6 pt-5 max-w-sm">
            <div className="bg-white/90 backdrop-blur rounded-2xl border border-neutral-100 shadow-sm p-4">
              <p className="text-sm font-semibold text-neutral-800">
                {role === "student" ? "Benefits for students" : "Benefits for admins"}
              </p>
              <ul className="mt-2 text-sm text-neutral-600 space-y-1.5">
                {role === "student" ? (
                  <>
                    <li className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                      Browse and enroll in minutes
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                      Track progress and deadlines
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      Stay updated with announcements
                    </li>
                  </>
                ) : (
                  <>
                    <li className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
                      Create and manage courses
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      Control capacity & waitlists
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                      View enrollment analytics
                    </li>
                  </>
                )}
              </ul>
            </div>

            <div className="bg-white/90 backdrop-blur rounded-2xl border border-neutral-100 shadow-sm p-4">
              <p className="text-sm font-semibold text-neutral-800">Getting started</p>
              <div className="mt-3 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="h-2.5 w-2.5 mt-1 rounded-full bg-indigo-500" />
                  <div className="text-sm text-neutral-600">
                    Create your {role} account and set your password.
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-2.5 w-2.5 mt-1 rounded-full bg-violet-500" />
                  <div className="text-sm text-neutral-600">
                    {role === "student" ? "Browse courses and enroll instantly." : "Add courses and adjust capacity."}
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-2.5 w-2.5 mt-1 rounded-full bg-emerald-500" />
                  <div className="text-sm text-neutral-600">
                    {role === "student" ? "Track progress and deadlines." : "Monitor enrollments and export reports."}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom: Illustration card */}
          <div className="px-6 pb-6">
            <div className="relative rounded-2xl overflow-hidden bg-white/95 backdrop-blur border border-neutral-100 shadow-sm p-4 flex items-center gap-4">
              <img
                src="https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?q=80&w=600&auto=format&fit=crop"
                alt="Onboarding"
                className="w-28 h-28 rounded-xl object-cover"
              />
              <div>
                <p className="text-sm font-semibold text-neutral-800">{hero.title}</p>
                <p className="text-sm text-neutral-600 mt-1">
                  {role === "student"
                    ? "Create your account to start learning with clarity."
                    : "Create your admin account to manage courses efficiently."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
