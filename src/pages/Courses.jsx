// src/pages/Courses.jsx
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { supabase } from "../supabaseClient";
import {
  BookOpen,
  User,
  Calendar,
  Users as UsersIcon,
  Info,
  CheckCircle2,
} from "lucide-react";

const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.8, ease: "easeOut" } },
};

const containerStagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemFade = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

// Fixed working image URLs with fallback system
const courseImages = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800&auto=format&fit=crop&q=80",
];

// Default fallback image
const defaultImage = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80";

export default function Courses() {
  const [session, setSession] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState({});
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [query, setQuery] = useState("");

  // Subscribe to auth
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) setSession(session);
    });
    const { subscription } = supabase.auth.onAuthStateChange((_evt, s) =>
      setSession(s)
    );
    return () => {
      mounted = false;
      subscription?.unsubscribe?.();
    };
  }, []);

  // Load published courses
  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const { data, error } = await supabase
        .from("courses")
        .select(
          "id,title,description,faculty_name,start_date,end_date,max_enrollments,created_at,is_published"
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      setCourses((data ?? []).filter((c) => c.is_published));
    } catch (e) {
      setErrorMsg(e.message || "Failed to load courses.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load current user's enrollments
  const fetchMyEnrollments = useCallback(async () => {
    if (!session?.user?.id) {
      setEnrolledIds(new Set());
      return;
    }
    try {
      const { data, error } = await supabase
        .from("enrollments")
        .select("course_id,status")
        .eq("student_id", session.user.id);
      if (error) throw error;
      const ids = new Set((data ?? []).map((r) => r.course_id));
      setEnrolledIds(ids);
    } catch (e) {
      setErrorMsg(e.message || "Failed to load enrollments.");
    }
  }, [session?.user?.id]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);
  useEffect(() => {
    fetchMyEnrollments();
  }, [fetchMyEnrollments]);

  // Simple search
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        (c.title || "").toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q) ||
        (c.faculty_name || "").toLowerCase().includes(q)
    );
  }, [courses, query]);

  const fmtDate = (d) => {
    if (!d) return "—";
    const x = new Date(d);
    if (Number.isNaN(x.getTime())) return String(d);
    return x.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };
  const fmtDT = (d) => {
    if (!d) return "—";
    const x = new Date(d);
    if (Number.isNaN(x.getTime())) return String(d);
    return x.toLocaleString();
  };

  // Function to get deterministic image for course
  const getCourseImage = (courseId, index) => {
    // Use course ID hash for consistent image selection
    let sum = 0;
    for (let i = 0; i < courseId.length; i++) {
      sum += courseId.charCodeAt(i);
    }
    const imageIndex = (sum + index) % courseImages.length;
    return courseImages[imageIndex];
  };

  // Enroll
  const handleEnroll = useCallback(
    async (courseId) => {
      setErrorMsg("");
      setSuccessMsg("");
      if (!session?.user?.id) {
        setErrorMsg("Please sign in to enroll.");
        return;
      }
      if (enrolledIds.has(courseId)) {
        setSuccessMsg("Already enrolled in this course.");
        return;
      }
      try {
        setEnrolling((m) => ({ ...m, [courseId]: true }));
        const { error } = await supabase.from("enrollments").insert([
          { course_id: courseId, student_id: session.user.id, status: "active" },
        ]);
        if (error) {
          const msg = (error.message || "").toLowerCase();
          if (msg.includes("duplicate") || msg.includes("unique")) {
            setSuccessMsg("Already enrolled in this course.");
          } else {
            throw error;
          }
        } else {
          setEnrolledIds((prev) => new Set(prev).add(courseId));
          setSuccessMsg("Enrollment successful!");
        }
      } catch (e) {
        setErrorMsg(e.message || "Enrollment failed.");
      } finally {
        setEnrolling((m) => ({ ...m, [courseId]: false }));
      }
    },
    [session?.user?.id, enrolledIds]
  );

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-white"
      variants={pageVariants}
      initial="initial"
      animate="animate"
    >
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(600px_300px_at_20%_-20%,rgba(99,102,241,0.12),transparent)]" />
        <div className="max-w-7xl mx-auto px-6 pt-14 pb-10 text-center">
          <motion.h1
            variants={itemFade}
            initial="hidden"
            animate="show"
            className="text-4xl md:text-5xl font-extrabold tracking-tight text-neutral-900"
          >
            Explore{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Courses
            </span>
          </motion.h1>
          <motion.p
            variants={itemFade}
            initial="hidden"
            animate="show"
            className="mt-3 text-neutral-600 max-w-2xl mx-auto"
          >
            Discover currently published courses and enroll in seconds.
          </motion.p>

          {/* Search */}
          <div className="mt-6 max-w-lg mx-auto">
            <div className="flex items-center rounded-2xl border bg-white/80 backdrop-blur px-3 py-2 shadow-sm">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                className="text-neutral-500 mr-2"
              >
                <path
                  fill="currentColor"
                  d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 5 1.5-1.5zM4 9.5C4 6.46 6.46 4 9.5 4S15 6.46 15 9.5 12.54 15 9.5 15 4 12.54 4 9.5"
                />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, faculty, or description…"
                className="w-full bg-transparent outline-none text-sm md:text-base py-1"
              />
            </div>
          </div>

          {/* Status messages */}
          {(errorMsg || successMsg) && (
            <div className="mt-4 max-w-xl mx-auto">
              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  <Info className="mt-0.5 h-4 w-4" /> {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="mt-2 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4" /> {successMsg}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Course grid */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="text-center text-neutral-500">Loading courses…</div>
          ) : filtered.length === 0 ? (
            <div className="text-center text-neutral-600">
              No courses match the current filters.
            </div>
          ) : (
            <motion.div
              variants={containerStagger}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {filtered.map((c, i) => {
                const isEnrolled = enrolledIds.has(c.id);
                const enrollingNow = !!enrolling[c.id];
                const courseImg = getCourseImage(c.id, i);

                return (
                  <motion.article
                    key={c.id}
                    variants={itemFade}
                    className="group relative rounded-3xl border border-neutral-200/70 bg-white shadow-md hover:shadow-xl transition-all overflow-hidden"
                  >
                    {/* Course image */}
                    <div className="h-44 w-full overflow-hidden">
                      <img
                        src={courseImg}
                        alt={c.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.target.src = defaultImage;
                        }}
                        loading="lazy"
                      />
                    </div>

                    <div className="p-5 flex flex-col h-full">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <BookOpen size={18} className="text-indigo-600" />
                          <h3 className="text-lg font-semibold text-neutral-900 leading-tight">
                            {c.title}
                          </h3>
                        </div>
                        <span className="text-[11px] rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1 border border-emerald-200">
                          Published
                        </span>
                      </div>

                      {/* Description */}
                      <p className="mt-3 text-sm text-neutral-700 line-clamp-3 group-hover:line-clamp-5 transition-all">
                        {c.description || "No description provided."}
                      </p>

                      {/* Meta grid */}
                      <div className="mt-4 grid gap-2 text-[13px] text-neutral-700">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-neutral-500" />
                          <span className="font-medium">Faculty:</span>
                          <span className="ml-1">{c.faculty_name || "—"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-neutral-500" />
                          <span className="font-medium">Schedule:</span>
                          <span className="ml-1">
                            {fmtDate(c.start_date)} — {fmtDate(c.end_date)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <UsersIcon className="h-4 w-4 text-neutral-500" />
                          <span className="font-medium">Max Enrollments:</span>
                          <span className="ml-1">
                            {c.max_enrollments ?? "—"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Info className="h-4 w-4 text-neutral-500" />
                          <span className="font-medium">Created:</span>
                          <span className="ml-1">{fmtDT(c.created_at)}</span>
                        </div>
                      </div>

                      {/* Enroll button */}
                      <div className="mt-5 flex items-center justify-between">
                        <div className="text-xs text-neutral-500">
                          Enroll to get access to materials and announcements.
                        </div>
                        <button
                          disabled={isEnrolled || enrollingNow}
                          onClick={() => handleEnroll(c.id)}
                          className={
                            "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white shadow transition focus:outline-none focus:ring-2 focus:ring-offset-2 " +
                            (isEnrolled
                              ? "bg-neutral-400 cursor-not-allowed"
                              : enrollingNow
                              ? "bg-indigo-400 cursor-wait"
                              : "bg-indigo-600 hover:bg-indigo-500 focus:ring-indigo-500")
                          }
                        >
                          {isEnrolled
                            ? "Enrolled"
                            : enrollingNow
                            ? "Enrolling…"
                            : "Enroll Now"}
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>
    </motion.div>
  );
}
