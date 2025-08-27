import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BookOpen, 
  XCircle, 
  CheckCircle2, 
  User, 
  Calendar, 
  Mail, 
  LogOut,
  Search,
  Filter,
  RefreshCw,
  GraduationCap,
  Clock,
  AlertCircle
} from "lucide-react";
import { supabase } from "../../supabaseClient";

// Animation variants
const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.6, 
      ease: "easeOut",
      staggerChildren: 0.1,
      delayChildren: 0.2
    } 
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { duration: 0.5, ease: "easeOut" }
  },
  hover: { 
    y: -5,
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
    transition: { duration: 0.3 }
  }
};

const buttonVariants = {
  hover: { scale: 1.05, transition: { duration: 0.2 } },
  tap: { scale: 0.95, transition: { duration: 0.1 } }
};

export default function StudentDashboard() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrollments, setEnrollments] = useState([]);
  const [updating, setUpdating] = useState({});
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setSession(session);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_evt, s) => {
      if (mounted) setSession(s);
    });
    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const user = session?.user || null;
  const displayName =
    user?.user_metadata?.display_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    (user?.email ? user.email.split("@")[0] : "Student");
  const email = user?.email || "";

  const fetchEnrollments = useCallback(async () => {
    if (!user?.id) {
      setEnrollments([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg("");
    try {
      const { data, error } = await supabase
        .from("enrollments")
        .select(`
          id,
          status,
          created_at,
          course_id,
          courses (
            id,
            title,
            description,
            is_published,
            created_at,
            faculty_name,
            start_date,
            end_date,
            max_enrollments
          )
        `)
        .eq("student_id", user.id)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      setEnrollments(data ?? []);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load enrollments.");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchEnrollments();
  }, [fetchEnrollments]);

  // Filter enrollments based on search and status
  const filteredEnrollments = enrollments.filter(enrollment => {
    const course = enrollment.courses;
    const matchesSearch = course?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course?.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course?.faculty_name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || enrollment.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Sort enrollments - active first
  const sortedEnrollments = [...filteredEnrollments].sort((a, b) => {
    if (a.status === b.status) return new Date(b.created_at) - new Date(a.created_at);
    if (a.status === "active") return -1;
    if (b.status === "active") return 1;
    return 0;
  });

  const cancelEnrollment = useCallback(async (enrollmentId) => {
    const confirmCancel = window.confirm("Are you sure you want to cancel this enrollment?");
    if (!confirmCancel) return;

    setErrorMsg("");
    setInfoMsg("");
    try {
      setUpdating((m) => ({ ...m, [enrollmentId]: true }));
      const { error } = await supabase
        .from("enrollments")
        .update({ status: "cancelled" })
        .eq("id", enrollmentId);
      
      if (error) throw error;
      await fetchEnrollments();
      setInfoMsg("Enrollment cancelled successfully.");
    } catch (err) {
      setErrorMsg(err.message || "Failed to cancel enrollment.");
    } finally {
      setUpdating((m) => ({ ...m, [enrollmentId]: false }));
    }
  }, [fetchEnrollments]);

  const removeEnrollment = useCallback(async (enrollmentId) => {
    const confirmDelete = window.confirm("Are you sure you want to remove this enrollment? This action cannot be undone.");
    if (!confirmDelete) return;

    setErrorMsg("");
    setInfoMsg("");
    try {
      setUpdating((m) => ({ ...m, [enrollmentId]: true }));
      const { error } = await supabase
        .from("enrollments")
        .delete()
        .eq("id", enrollmentId);
      
      if (error) throw error;
      await fetchEnrollments();
      setInfoMsg("Enrollment removed successfully.");
    } catch (err) {
      setErrorMsg(err.message || "Failed to remove enrollment.");
    } finally {
      setUpdating((m) => ({ ...m, [enrollmentId]: false }));
    }
  }, [fetchEnrollments]);

  const handleReEnroll = useCallback(async (courseId) => {
    setErrorMsg("");
    setInfoMsg("");
    try {
      const existing = enrollments.find((e) => e.course_id === courseId && e.status === "cancelled");
      if (!existing) throw new Error("No cancelled enrollment found.");

      const { error } = await supabase
        .from("enrollments")
        .update({ status: "active" })
        .eq("id", existing.id);
      
      if (error) throw error;
      setInfoMsg("Successfully re-enrolled in the course.");
      await fetchEnrollments();
    } catch (err) {
      setErrorMsg(err.message || "Failed to re-enroll.");
    }
  }, [enrollments, fetchEnrollments]);

  const handleSignOut = useCallback(async () => {
    setErrorMsg("");
    setInfoMsg("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (err) {
      setErrorMsg(err.message || "Failed to sign out.");
    }
  }, []);

  // Statistics
  const stats = {
    total: enrollments.length,
    active: enrollments.filter(e => e.status === "active").length,
    cancelled: enrollments.filter(e => e.status === "cancelled").length
  };

  if (!session) {
    return (
      <motion.div 
        className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center"
        variants={pageVariants} 
        initial="hidden" 
        animate="visible"
      >
        <motion.div 
          className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md w-full mx-4"
          variants={cardVariants}
        >
          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-8 h-8 text-indigo-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Student Dashboard</h2>
          <p className="text-gray-600 mb-6">Please sign in to view your enrollments and course progress.</p>
          <motion.button
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            onClick={() => window.location.href = '/auth'}
          >
            Sign In
          </motion.button>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50"
      variants={pageVariants} 
      initial="hidden" 
      animate="visible"
    >
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10">
        
        {/* Header Card */}
        <motion.div 
          className="mb-8 bg-white rounded-3xl shadow-xl border border-gray-100 p-8 relative overflow-hidden"
          variants={cardVariants}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full -translate-y-16 translate-x-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-500/20 to-indigo-500/20 rounded-full translate-y-12 -translate-x-12" />
          
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <motion.div 
                className="relative"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.3 }}
              >
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <GraduationCap className="text-white w-8 h-8" />
                </div>
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse" />
              </motion.div>
              
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Welcome back, <span className="text-indigo-600">{displayName}</span>
                </h1>
                <div className="flex items-center gap-2 mt-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">{email}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-sm text-gray-500">Online</span>
                </div>
              </div>
            </div>
            
            <motion.button
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              onClick={handleSignOut}
              className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-medium shadow-lg"
            >
              <LogOut size={18} />
              Sign Out
            </motion.button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          variants={cardVariants}
        >
          <StatCard 
            title="Total Enrollments" 
            value={stats.total} 
            icon={<BookOpen className="w-6 h-6 text-indigo-600" />}
            color="indigo"
          />
          <StatCard 
            title="Active Courses" 
            value={stats.active} 
            icon={<CheckCircle2 className="w-6 h-6 text-green-600" />}
            color="green"
          />
          <StatCard 
            title="Cancelled" 
            value={stats.cancelled} 
            icon={<XCircle className="w-6 h-6 text-red-600" />}
            color="red"
          />
        </motion.div>

        {/* Filters */}
        <motion.div 
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8"
          variants={cardVariants}
        >
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">My Enrollments</h2>
              <p className="text-gray-600">Manage your course enrollments and track progress</p>
            </div>
            
            <div className="flex gap-4 w-full md:w-auto">
              <div className="relative flex-1 md:flex-none">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search courses..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-full md:w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="cancelled">Cancelled</option>
              </select>
              
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                onClick={fetchEnrollments}
                className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Alert Messages */}
        <AnimatePresence>
          {(errorMsg || infoMsg) && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="mb-6"
            >
              {errorMsg && (
                <motion.div 
                  className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg shadow-sm"
                  initial={{ x: -100 }}
                  animate={{ x: 0 }}
                  exit={{ x: -100 }}
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    <span>{errorMsg}</span>
                  </div>
                </motion.div>
              )}
              {infoMsg && (
                <motion.div 
                  className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 rounded-r-lg shadow-sm"
                  initial={{ x: 100 }}
                  animate={{ x: 0 }}
                  exit={{ x: 100 }}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{infoMsg}</span>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Enrollments List */}
        {loading ? (
          <motion.div 
            className="bg-white rounded-2xl shadow-lg p-12 text-center"
            variants={cardVariants}
          >
            <div className="flex flex-col items-center gap-4">
              <div className="w-8 h-8 border-2 border-gray-300 border-t-indigo-600 rounded-full animate-spin" />
              <p className="text-gray-500">Loading your enrollments...</p>
            </div>
          </motion.div>
        ) : sortedEnrollments.length === 0 ? (
          <motion.div 
            className="bg-white rounded-2xl shadow-lg p-12 text-center"
            variants={cardVariants}
          >
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchQuery || statusFilter !== "all" ? "No matching enrollments" : "No enrollments yet"}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery || statusFilter !== "all" 
                ? "Try adjusting your search or filter criteria." 
                : "Start by enrolling in courses from the course catalog."
              }
            </p>
            {(!searchQuery && statusFilter === "all") && (
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                onClick={() => window.location.href = '/courses'}
              >
                Browse Courses
              </motion.button>
            )}
          </motion.div>
        ) : (
          <motion.div className="space-y-4" variants={cardVariants}>
            {sortedEnrollments.map((enrollment, index) => (
              <EnrollmentCard
                key={enrollment.id}
                enrollment={enrollment}
                index={index}
                updating={updating}
                onCancel={cancelEnrollment}
                onRemove={removeEnrollment}
                onReEnroll={handleReEnroll}
              />
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function StatCard({ title, value, icon, color }) {
  const colorClasses = {
    indigo: "bg-indigo-100",
    green: "bg-green-100", 
    red: "bg-red-100"
  };

  return (
    <motion.div
      className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 cursor-pointer"
      variants={cardVariants}
      whileHover="hover"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}

function EnrollmentCard({ enrollment, index, updating, onCancel, onRemove, onReEnroll }) {
  const course = enrollment.courses;
  const isCancelled = enrollment.status === "cancelled";
  const isUpdating = updating[enrollment.id];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <motion.div 
            className="mt-1"
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.2 }}
          >
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-indigo-600" />
            </div>
          </motion.div>
          
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-1">
              {course?.title || "Untitled Course"}
            </h3>
            {course?.description && (
              <p className="text-gray-600 mb-2 line-clamp-2">{course.description}</p>
            )}
            
            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
              {course?.faculty_name && (
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  <span>{course.faculty_name}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>Enrolled {new Date(enrollment.created_at).toLocaleDateString()}</span>
              </div>
              {course?.start_date && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>Starts {new Date(course.start_date).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <motion.span
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
              isCancelled 
                ? "bg-red-100 text-red-700" 
                : "bg-green-100 text-green-700"
            }`}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            {isCancelled ? (
              <>
                <XCircle className="h-4 w-4" />
                Cancelled
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Active
              </>
            )}
          </motion.span>

          {isCancelled ? (
            <motion.button
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              onClick={() => onReEnroll(enrollment.course_id)}
              disabled={isUpdating}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {isUpdating ? "Processing..." : "Re-enroll"}
            </motion.button>
          ) : (
            <div className="flex gap-2">
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                onClick={() => onCancel(enrollment.id)}
                disabled={isUpdating}
                className="bg-yellow-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-yellow-700 disabled:opacity-50 transition-colors"
              >
                {isUpdating ? "Processing..." : "Cancel"}
              </motion.button>
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                onClick={() => onRemove(enrollment.id)}
                disabled={isUpdating}
                className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {isUpdating ? "Processing..." : "Remove"}
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
