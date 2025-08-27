import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "../../supabaseClient";
import {
  BookOpen, Users, AlertTriangle, LogOut, Pencil, Trash2, X,
  Plus, Eye, EyeOff, Calendar, User, Hash, Clock, Sparkles,
  TrendingUp, Activity, Award, Settings, Search, ChevronDown,
  CheckCircle, XCircle
} from "lucide-react";

// Simplified animation variants
const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.6, 
      ease: "easeOut", 
      staggerChildren: 0.15,
      delayChildren: 0.1 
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
    scale: 1.02, 
    y: -5,
    transition: { duration: 0.3 }
  }
};

const buttonVariants = {
  hover: { scale: 1.05, transition: { duration: 0.2 } },
  tap: { scale: 0.95, transition: { duration: 0.1 } }
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } }
};

export default function AdminDashboard({ onSignOut }) {
  const [session, setSession] = useState(null);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [userMap, setUserMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [enrollmentLoading, setEnrollmentLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [form, setForm] = useState({
    title: "", 
    description: "", 
    is_published: false,
    start_date: "", 
    end_date: "", 
    faculty_name: "",
    max_enrollments: "",
  });

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) setSession(session);
    });
    const { subscription } = supabase.auth.onAuthStateChange((_event, s) => {
      if (mounted) setSession(s);
    });
    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const user = session?.user || null;
  const displayName = user?.user_metadata?.full_name || user?.email || "Admin";

  const fetchCourses = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setErrorMsg("");
    setInfoMsg("");
    try {
      const { data, error } = await supabase.from("courses")
        .select("id,title,description,is_published,created_at,created_by,start_date,end_date,faculty_name,max_enrollments")
        .order("created_at", { ascending: false });
      if (error) throw error;
      const mine = (data ?? []).filter(c => c.created_by === user.id);
      setCourses(mine);
    } catch (e) {
      setErrorMsg(e.message || "Failed to load courses.");
    } finally { 
      setLoading(false); 
    }
  }, [user?.id]);

  useEffect(() => { 
    fetchCourses(); 
  }, [fetchCourses]);

  const computeStats = useCallback(async (courseId) => {
    try {
      const { data, error } = await supabase.from("enrollments").select("id,status").eq("course_id", courseId);
      if (error) throw error;
      return { total: data?.length || 0, active: data?.filter(e => e.status === "active").length || 0 };
    } catch { 
      return { total: 0, active: 0 }; 
    }
  }, []);

  // FIXED: Enhanced fetchEnrollments function
  const fetchEnrollments = useCallback(async () => {
    if (!selectedCourseId) { 
      setEnrollments([]); 
      return; 
    }
    
    setEnrollmentLoading(true);
    setErrorMsg("");
    setInfoMsg("");
    
    try {
      // Try to use the RPC function first
      const { data: rpcData, error: rpcError } = await supabase
        .rpc('get_enrollments_with_users', { 
          course_uuid: selectedCourseId 
        });
        
      if (!rpcError && rpcData) {
        setEnrollments(rpcData);
        return;
      }
      
      // Fallback: Get basic enrollment data
      const { data: enrollmentData, error } = await supabase
        .from("enrollments")
        .select("id, status, created_at, student_id")
        .eq("course_id", selectedCourseId)
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      
      // Try to enrich with user data
      if (enrollmentData && enrollmentData.length > 0) {
        const studentIds = enrollmentData.map(e => e.student_id).filter(Boolean);
        
        if (studentIds.length > 0) {
          try {
            // Try to get profiles data
            const { data: profiles } = await supabase
              .from("profiles")
              .select("id, full_name, email")
              .in("id", studentIds);
              
            const enrichedEnrollments = enrollmentData.map(enrollment => {
              const profile = profiles?.find(p => p.id === enrollment.student_id);
              return {
                ...enrollment,
                student_name: profile?.full_name || null,
                student_email: profile?.email || null
              };
            });
            
            setEnrollments(enrichedEnrollments);
          } catch (profileError) {
            // If profiles fail, just show basic data with shortened IDs
            const basicEnrollments = enrollmentData.map(enrollment => ({
              ...enrollment,
              student_name: `Student ${enrollment.student_id.substring(0, 8)}...`,
              student_email: null
            }));
            setEnrollments(basicEnrollments);
          }
        } else {
          setEnrollments(enrollmentData);
        }
      } else {
        setEnrollments([]);
      }
    } catch (e) {
      console.error("Enrollment fetch error:", e);
      setErrorMsg(e.message || "Failed to load enrollments");
    } finally { 
      setEnrollmentLoading(false); 
    }
  }, [selectedCourseId]);

  useEffect(() => { 
    fetchEnrollments(); 
  }, [fetchEnrollments]);

  const toggleEnrollment = async (enrollment) => {
    setErrorMsg(""); 
    setInfoMsg("");
    try {
      const newStatus = enrollment.status === "active" ? "cancelled" : "active";
      const { error } = await supabase.from("enrollments").update({ status: newStatus }).eq("id", enrollment.id);
      if (error) throw error;
      setInfoMsg("Enrollment status updated.");
      fetchEnrollments();
    } catch (e) {
      setErrorMsg(e.message || "Failed to update enrollment");
    }
  };

  const removeEnrollment = async (id) => {
    setErrorMsg(""); 
    setInfoMsg("");
    try {
      const { error } = await supabase.from("enrollments").delete().eq("id", id);
      if (error) throw error;
      setInfoMsg("Enrollment removed.");
      fetchEnrollments();
    } catch (e) {
      setErrorMsg(e.message || "Failed to remove enrollment");
    }
  };

  const handleSave = useCallback(async () => {
    if (!user?.id) return;
    if (form.start_date && form.end_date && new Date(form.start_date) > new Date(form.end_date)) {
      setErrorMsg("Start date cannot be after end date");
      return;
    }
    if (form.max_enrollments && Number(form.max_enrollments) <= 0) {
      setErrorMsg("Max enrollments must be positive");
      return;
    }
    setSaving(true);
    setErrorMsg(""); 
    setInfoMsg("");
    try {
      const payload = {
        title: form.title, 
        description: form.description || null, 
        is_published: form.is_published,
        start_date: form.start_date || null, 
        end_date: form.end_date || null,
        faculty_name: form.faculty_name || null,
        max_enrollments: form.max_enrollments ? Number(form.max_enrollments) : null,
      };
      if (editingId) {
        const { error } = await supabase.from("courses").update(payload).eq("id", editingId);
        if (error) throw error;
        setInfoMsg("Course updated.");
      } else {
        const { error } = await supabase.from("courses").insert([{ ...payload, created_by: user.id }]);
        if (error) throw error;
        setInfoMsg("Course created.");
      }
      setForm({ 
        title: "", 
        description: "", 
        is_published: false, 
        start_date: "", 
        end_date: "", 
        faculty_name: "", 
        max_enrollments: "" 
      });
      setEditingId(null);
      fetchCourses();
    } catch (e) {
      setErrorMsg(e.message || "Failed to save course");
    } finally { 
      setSaving(false); 
    }
  }, [form, editingId, user?.id, fetchCourses]);

  const startEdit = (course) => {
    setEditingId(course.id);
    setForm({
      title: course.title, 
      description: course.description || "", 
      is_published: course.is_published || false,
      start_date: course.start_date ?? "", 
      end_date: course.end_date ?? "",
      faculty_name: course.faculty_name ?? "", 
      max_enrollments: course.max_enrollments?.toString() ?? "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ 
      title: "", 
      description: "", 
      is_published: false, 
      start_date: "", 
      end_date: "", 
      faculty_name: "", 
      max_enrollments: ""
    });
    setErrorMsg("");
  };

  const removeCourse = async (id) => {
    setErrorMsg(""); 
    setInfoMsg("");
    try {
      const { error } = await supabase.from("courses").delete().eq("id", id);
      if (error) throw error;
      if (selectedCourseId === id) {
        setSelectedCourseId(null);
        setEnrollments([]);
      }
      setInfoMsg("Course removed.");
      fetchCourses();
    } catch (e) {
      setErrorMsg(e.message || "Failed to remove course");
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    onSignOut?.();
  };

  const filteredCourses = courses.filter(course => {
    const q = searchQuery.trim().toLowerCase();
    const matches = course.title.toLowerCase().includes(q) || 
                   (course.description || "").toLowerCase().includes(q) || 
                   (course.faculty_name || "").toLowerCase().includes(q);
    if (filterStatus === "all") return matches;
    if (filterStatus === "published") return matches && course.is_published === true;
    if (filterStatus === "draft") return matches && !course.is_published;
    return matches;
  });

  const totalEnrollments = enrollments.length;
  const activeEnrollments = enrollments.filter(e => e.status === "active").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      <motion.div 
        className="pt-20 px-8 pb-8 max-w-7xl mx-auto"
        variants={pageVariants}
        initial="hidden"
        animate="visible"
      >
        
        {/* Modern Header */}
        <motion.div 
          className="mb-12"
          variants={cardVariants}
        >
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full -translate-y-20 translate-x-20" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-blue-500/20 to-indigo-500/20 rounded-full translate-y-16 -translate-x-16" />
            
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-6">
                <motion.div 
                  className="relative"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <Settings className="text-white w-8 h-8" />
                  </div>
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse" />
                </motion.div>
                
                <div>
                  <motion.h1 
                    className="text-3xl font-bold text-gray-900 mb-1"
                    variants={fadeIn}
                  >
                    Admin Dashboard
                  </motion.h1>
                  <motion.p 
                    className="text-gray-600 text-lg"
                    variants={fadeIn}
                  >
                    Welcome back, <span className="font-semibold text-indigo-600">{displayName}</span>
                  </motion.p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-sm text-gray-500">System Online</span>
                  </div>
                </div>
              </div>
              
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-medium shadow-lg"
                onClick={handleSignOut}
              >
                <LogOut size={18} />
                Sign Out
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Alert Messages */}
        <AnimatePresence>
          {(errorMsg || infoMsg) && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6"
            >
              {errorMsg && (
                <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg shadow-sm">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-5 h-5" />
                    <span>{errorMsg}</span>
                  </div>
                </div>
              )}
              {infoMsg && (
                <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 rounded-r-lg shadow-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>{infoMsg}</span>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10"
          variants={cardVariants}
        >
          <StatCard
            title="Total Courses"
            value={courses.length}
            icon={<BookOpen className="w-8 h-8 text-indigo-600" />}
            color="indigo"
            subtext="Your created courses"
          />
          <StatCard
            title="Total Enrollments"
            value={totalEnrollments}
            icon={<Users className="w-8 h-8 text-emerald-600" />}
            color="emerald"
            subtext="Selected course enrollments"
          />
          <StatCard
            title="Active Students"
            value={activeEnrollments}
            icon={<Activity className="w-8 h-8 text-amber-600" />}
            color="amber"
            subtext="Currently active"
          />
        </motion.div>

        {/* Course Form */}
        <motion.div 
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-10"
          variants={cardVariants}
        >
          <div className="flex items-center gap-4 mb-8">
            <motion.div 
              className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center"
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.3 }}
            >
              <Plus className="w-6 h-6 text-indigo-600" />
            </motion.div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {editingId ? "Edit Course" : "Create New Course"}
              </h2>
              <p className="text-gray-600">Fill in the course details below</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Course Title *</label>
              <input
                type="text"
                placeholder="Enter course title..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                value={form.title}
                onChange={e => setForm({...form, title: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Faculty Name</label>
              <input
                type="text"
                placeholder="Enter faculty name..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                value={form.faculty_name}
                onChange={e => setForm({...form, faculty_name: e.target.value})}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                rows="4"
                placeholder="Enter course description..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                value={form.description}
                onChange={e => setForm({...form, description: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                value={form.start_date}
                onChange={e => setForm({...form, start_date: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                value={form.end_date}
                onChange={e => setForm({...form, end_date: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Max Enrollments</label>
              <input
                type="number"
                min="1"
                placeholder="Enter max enrollments..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                value={form.max_enrollments}
                onChange={e => setForm({...form, max_enrollments: e.target.value})}
              />
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="published"
                checked={form.is_published}
                onChange={e => setForm({...form, is_published: e.target.checked})}
                className="w-5 h-5 text-indigo-600 rounded"
              />
              <label htmlFor="published" className="text-sm font-medium text-gray-700">
                Publish course immediately
              </label>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-8">
            <motion.button
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              onClick={handleSave}
              disabled={saving || !form.title.trim()}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium shadow-lg disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {editingId ? "Update Course" : "Create Course"}
                </>
              )}
            </motion.button>

            {editingId && (
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                onClick={cancelEdit}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
              >
                Cancel
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Courses Table */}
        <motion.div 
          className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
          variants={cardVariants}
        >
          <div className="p-8 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Your Courses ({filteredCourses.length})</h3>
                <p className="text-gray-600 mt-1">Manage and track your course offerings</p>
              </div>
              
              <div className="flex gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search courses..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left p-6 font-semibold text-gray-700">Course</th>
                  <th className="text-left p-6 font-semibold text-gray-700">Faculty</th>
                  <th className="text-left p-6 font-semibold text-gray-700">Status</th>
                  <th className="text-left p-6 font-semibold text-gray-700">Enrollments</th>
                  <th className="text-left p-6 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-12 text-gray-500">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 h-8 border-2 border-gray-300 border-t-indigo-600 rounded-full animate-spin" />
                        Loading courses...
                      </div>
                    </td>
                  </tr>
                ) : filteredCourses.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-12">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                          <BookOpen className="w-8 h-8 text-gray-400" />
                        </div>
                        <div>
                          <p className="text-lg font-medium text-gray-900">No courses found</p>
                          <p className="text-gray-500">
                            {courses.length === 0 ? "Create your first course above." : "Try adjusting your search or filters."}
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredCourses.map((course, index) => (
                    <CourseRow
                      key={course.id}
                      course={course}
                      index={index}
                      computeStats={computeStats}
                      onEdit={() => startEdit(course)}
                      onRemove={() => removeCourse(course.id)}
                      selected={selectedCourseId === course.id}
                      onSelect={() => setSelectedCourseId(selectedCourseId === course.id ? null : course.id)}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </motion.div>

      {/* FIXED: Enrollment Sidebar with proper student data display */}
      <AnimatePresence>
        {selectedCourseId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
              onClick={() => setSelectedCourseId(null)}
            />
            <motion.div
              initial={{ opacity: 0, x: 400 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 400 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed top-20 right-6 bottom-6 w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 overflow-hidden"
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Course Enrollments</h3>
                  <p className="text-sm text-gray-600">Manage student enrollments</p>
                </div>
                <button
                  onClick={() => setSelectedCourseId(null)}
                  className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto h-full">
                {enrollmentLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-8 h-8 border-2 border-gray-300 border-t-indigo-600 rounded-full animate-spin mb-4" />
                    <p className="text-gray-500">Loading enrollments...</p>
                  </div>
                ) : enrollments.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="font-medium text-gray-900">No enrollments yet</p>
                    <p className="text-sm text-gray-500 mt-1">Students will appear here when they enroll</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm bg-gray-50 rounded-lg p-3">
                      <span className="text-gray-600">Total: {enrollments.length} students</span>
                      <span className="text-green-600 font-medium">{activeEnrollments} active</span>
                    </div>
                    {enrollments.map((enrollment) => (
                      <div key={enrollment.id} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-indigo-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {enrollment.student_name || 
                                 enrollment.student_email || 
                                 `Student ${enrollment.student_id.substring(0, 8)}...`}
                              </p>
                              <p className="text-xs text-gray-500">
                                Enrolled: {new Date(enrollment.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            enrollment.status === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}>
                            {enrollment.status}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => toggleEnrollment(enrollment)}
                            className="flex-1 py-2 px-3 text-sm bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors"
                          >
                            {enrollment.status === "active" ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            onClick={() => removeEnrollment(enrollment.id)}
                            className="flex-1 py-2 px-3 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ title, value, icon, color, subtext }) {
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
          <p className="text-xs text-gray-500 mt-2">{subtext}</p>
        </div>
        <div className={`p-3 rounded-xl bg-${color}-100`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}

function CourseRow({ course, index, computeStats, onEdit, onRemove, selected, onSelect }) {
  const [stats, setStats] = useState({ total: 0, active: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setLoading(true);
      const s = await computeStats(course.id);
      if (isMounted) setStats(s);
      setLoading(false);
    })();
    return () => { isMounted = false; };
  }, [computeStats, course.id]);

  return (
    <motion.tr
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`hover:bg-gray-50 ${selected ? "bg-indigo-50" : ""}`}
    >
      <td className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{course.title}</h4>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{course.description || "No description"}</p>
            <p className="text-xs text-gray-500 mt-2">
              Created {new Date(course.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </td>
      <td className="p-6">
        <span className="text-sm text-gray-700">{course.faculty_name || "Not assigned"}</span>
        <p className="text-xs text-gray-500 mt-1">Max: {course.max_enrollments || "Unlimited"}</p>
      </td>
      <td className="p-6">
        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
          course.is_published 
            ? "bg-green-100 text-green-700" 
            : "bg-yellow-100 text-yellow-700"
        }`}>
          {course.is_published ? "Published" : "Draft"}
        </span>
      </td>
      <td className="p-6 text-center">
        <div className="text-lg font-semibold text-gray-900">
          {loading ? "..." : stats.total}
        </div>
        <div className="text-xs text-gray-500">
          {loading ? "" : `${stats.active} active`}
        </div>
      </td>
      <td className="p-6">
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onSelect}
            className="p-2 rounded-lg bg-indigo-100 text-indigo-600 hover:bg-indigo-200 transition-colors"
            title="View enrollments"
          >
            {selected ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onEdit}
            className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
            title="Edit course"
          >
            <Pencil className="w-4 h-4" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onRemove}
            className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
            title="Delete course"
          >
            <Trash2 className="w-4 h-4" />
          </motion.button>
        </div>
      </td>
    </motion.tr>
  );
}
