import React, { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "../supabaseClient";

/* ---------------- Animations ---------------- */
const cardIn = {
  initial: { opacity: 0, y: 24, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: "easeOut" } },
};
const staggerContainer = { animate: { transition: { staggerChildren: 0.08 } } };
const itemIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

/* ---------------- Right panel content ---------------- */
const tipsStudent = [
  "Use filters to match your schedule.",
  "Check announcements weekly.",
  "Track assignments and due dates.",
  "Bookmark favorite courses.",
  "Sync calendar for reminders.",
];
const tipsAdmin = [
  "Set seat capacity & waitlists.",
  "Pin important announcements.",
  "Export enrollments quickly.",
  "Review trends weekly.",
  "Invite co-instructors.",
];

const activities = [
  { img: "https://randomuser.me/api/portraits/women/44.jpg", name: "Anna Peterson", text: "Joined “Web Dev Basics”" },
  { img: "https://randomuser.me/api/portraits/men/46.jpg", name: "Chris Meadow", text: "Completed “UI Fundamentals”" },
  { img: "https://randomuser.me/api/portraits/women/12.jpg", name: "Maya Singh", text: "Submitted an assignment" },
  { img: "https://randomuser.me/api/portraits/men/32.jpg", name: "Liam Carter", text: "Booked office hours" },
  { img: "https://randomuser.me/api/portraits/women/68.jpg", name: "Isha Rao", text: "Asked a question in Forum" },
  { img: "https://randomuser.me/api/portraits/men/7.jpg", name: "Ethan Brooks", text: "Enrolled in “Data Structures”" },
];

function pickRandom(arr, n = 2) {
  const copy = [...arr];
  const out = [];
  for (let i = 0; i < n && copy.length; i++) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

export default function Signin() {
  const navigate = useNavigate();

  const [role, setRole] = useState("student"); // 'student' | 'admin'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminCode, setAdminCode] = useState(""); // required for admins
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const roleHint =
    role === "student"
      ? "Sign in to browse courses, enroll instantly, and track progress."
      : "Sign in to manage courses, capacity, and view enrollments.";

  const rightContent = useMemo(() => {
    const tips = role === "student" ? pickRandom(tipsStudent, 2) : pickRandom(tipsAdmin, 2);
    const acts = pickRandom(activities, 2);
    const candidates = [
      { type: "tips", data: tips },
      { type: "status", data: role },
      { type: "activity", data: acts },
    ];
    const middle = pickRandom(candidates, 2);
    return { tips, acts, middle };
  }, [role]);

  const validateEmail = (v) => /^\S+@\S+\.\S+$/.test(v);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!validateEmail(email)) return setError("Enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (role === "admin" && adminCode.trim().length === 0) {
      return setError("Enter your admin access code.");
    }

    setLoading(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      const user = data?.user;
      if (!user) {
        setError("User not found.");
        setLoading(false);
        return;
      }

      // Read role and code from user_metadata set during sign-up
      const meta = user.user_metadata || {};
      const userRole = meta.role || "student";

      // If admin chosen in UI, enforce admin checks
      if (role === "admin") {
        // Require the user to actually be an admin
        if (userRole !== "admin") {
          setError("This account is not an admin.");
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }
        // Validate admin_code (optional, remove if you don't want admin code)
        const savedCode = meta.admin_code;
        if (!savedCode || savedCode !== adminCode) {
          setError("Invalid admin access code.");
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }
        navigate("/dashboard/admin");
        return;
      }

      // Student path
      if (userRole === "admin") {
        // If the account is admin but UI toggle is student, still send to admin dashboard
        navigate("/dashboard/admin");
      } else {
        navigate("/dashboard/student");
      }
    } catch (ex) {
      setError("Failed to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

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
            Sign in to your account
          </motion.h1>

          {/* Role selector + hint */}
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
            <p className="text-neutral-600 mt-3">{roleHint}</p>
          </motion.div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <motion.div variants={itemIn}>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1">
                {role === "student" ? "Email address" : "Institution email"}
              </label>
              <input
                id="email"
                type="email"
                placeholder={role === "student" ? "you@example.com" : "you@university.edu"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-[15px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </motion.div>

            <motion.div variants={itemIn}>
              <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
                  type="text"
                  placeholder="Enter provided access code"
                  value={adminCode}
                  onChange={(e) => setAdminCode(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-[15px] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </motion.div>
            )}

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
              disabled={loading}
              className="w-full rounded-2xl bg-indigo-600 text-white font-semibold py-3 hover:bg-indigo-700 transition shadow-sm disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </motion.button>
          </form>

          <motion.div variants={itemIn} className="mt-6 text-sm flex items-center justify-between">
            <span className="text-neutral-500">New to EnrollEase?</span>
            <Link to="/signup" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Create account
            </Link>
          </motion.div>
        </motion.div>

        {/* Right: Visual column */}
        <div className="relative bg-gradient-to-b from-indigo-50 to-white p-0 md:p-0 overflow-hidden flex flex-col">
          {/* Hero banner */}
          <div className="relative h-48 md:h-56">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-indigo-200 via-indigo-300 to-indigo-400"
              initial={{ opacity: 0.9 }}
              animate={{ opacity: [0.85, 0.95, 0.85] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <div
              className="absolute inset-0 opacity-[0.5] pointer-events-none"
              style={{
                backgroundImage: "radial-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)",
                backgroundSize: "14px 14px",
              }}
            />
            <div className="absolute inset-0 flex flex-col items-start justify-end p-6">
              <div className="bg-white/85 backdrop-blur rounded-xl border border-neutral-100 shadow-sm px-4 py-3">
                <p className="text-sm font-semibold text-neutral-800">
                  {role === "student" ? "Resume your learning" : "Overview at a glance"}
                </p>
                <p className="text-xs text-neutral-600">
                  {role === "student" ? "Next class: 2:00 PM • UI Fundamentals" : "Pending approvals: 2 • Waitlist cleared: 1"}
                </p>
              </div>
            </div>
          </div>

          {/* Middle two randomized cards */}
          <div className="grid grid-cols-1 gap-4 p-6 pt-5">
            {rightContent.middle.map((block, idx) => {
              if (block.type === "tips") {
                return (
                  <motion.div
                    key={`tips-${idx}`}
                    variants={cardIn}
                    initial="initial"
                    animate="animate"
                    className="bg-white/95 backdrop-blur rounded-2xl border border-neutral-100 shadow-sm p-4"
                  >
                    <p className="text-sm font-semibold text-neutral-800">
                      {role === "student" ? "Quick tips for students" : "Quick tips for admins"}
                    </p>
                    <ul className="mt-2 text-sm text-neutral-600 space-y-1.5">
                      {rightContent.tips.map((t, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className={`h-2.5 w-2.5 mt-1 rounded-full ${i % 2 ? "bg-indigo-500" : "bg-violet-500"}`} />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                );
              }
              if (block.type === "status") {
                return (
                  <motion.div
                    key={`status-${idx}`}
                    variants={cardIn}
                    initial="initial"
                    animate="animate"
                    className="bg-white/95 backdrop-blur rounded-2xl border border-neutral-100 shadow-sm p-4"
                  >
                    <p className="text-sm font-semibold text-neutral-800">Status</p>
                    <div className="mt-2 text-sm text-neutral-600 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                        Platform uptime 99.9%
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                        {role === "student" ? "Next class starts in 2h" : "2 new enrollment requests"}
                      </div>
                    </div>
                  </motion.div>
                );
              }
              return (
                <motion.div
                  key={`activity-${idx}`}
                  variants={cardIn}
                  initial="initial"
                  animate="animate"
                  className="bg-white/95 backdrop-blur rounded-2xl border border-neutral-100 shadow-sm p-4"
                >
                  <p className="text-sm font-semibold text-neutral-800">Recent activity</p>
                  <div className="mt-2 space-y-3">
                    {rightContent.acts.map((a, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <img src={a.img} alt="" className="w-8 h-8 rounded-full" />
                        <div className="text-sm">
                          <p className="font-medium text-neutral-800">{a.name}</p>
                          <p className="text-neutral-500">{a.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Bottom illustration card */}
          <div className="px-6 pb-6">
            <div className="relative rounded-2xl overflow-hidden bg-white/95 backdrop-blur border border-neutral-100 shadow-sm p-4 flex items-center gap-4">
              <img
                src="https://images.unsplash.com/photo-1513258496099-48168024aec0?q=80&w=600&auto=format&fit=crop"
                alt="Learning together"
                className="w-28 h-28 rounded-xl object-cover"
              />
              <div>
                <p className="text-sm font-semibold text-neutral-800">
                  {role === "student" ? "Learn smarter, not harder" : "Manage courses with ease"}
                </p>
                <p className="text-sm text-neutral-600 mt-1">
                  {role === "student"
                    ? "Access courses, deadlines, and personalized progress in one place."
                    : "Review enrollments, adjust capacity, and share updates in minutes."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
