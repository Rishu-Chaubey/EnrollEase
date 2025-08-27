import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, UserCheck, ClipboardList, Users, ArrowRightCircle, Laptop, ClipboardCheck } from "lucide-react";

const float = {
  initial: { opacity: 0, y: 12, scale: 0.98 },
  animate: (i = 0) => ({
    opacity: 1,
    y: [0, -6, 0],
    transition: { delay: 0.12 + i * 0.08, duration: 2.8, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" },
  }),
};

const reveal = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const pageVariants = { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.8, ease: "easeOut" } } };

const steps = [
  { title: "1. Sign Up", description: "Create your free account and log in securely.", icon: <ArrowRightCircle size={30} /> },
  { title: "2. Browse & Enroll", description: "Find your desired courses and enroll instantly.", icon: <Laptop size={30} /> },
  { title: "3. Track & Succeed", description: "Monitor progress, submit assignments, and excel.", icon: <ClipboardCheck size={30} /> },
];

export default function Home() {
  return (
    <motion.div className="min-h-screen bg-neutral-100" variants={pageVariants} initial="initial" animate="animate">
      {/* Space under the global navbar */}
      <div className="pt-6 md:pt-8">
        <main className="px-4 md:px-6">
          <section
            className="relative max-w-7xl mx-auto rounded-3xl bg-white shadow-[0_20px_60px_-20px_rgba(0,0,0,0.25)] px-6 md:px-16 py-16 overflow-hidden"
          >
            <div
              className="absolute inset-0 opacity-[0.6] pointer-events-none"
              style={{
                backgroundImage: "radial-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)",
                backgroundSize: "14px 14px",
              }}
            />

            {/* Headline & CTA */}
            <div className="relative z-10 text-center flex flex-col items-center">
              <motion.h1
                variants={reveal}
                initial="initial"
                animate="animate"
                className="max-w-3xl text-4xl md:text-6xl font-semibold tracking-tight leading-[1.05] text-neutral-900"
              >
                Manage your learning journey with
                <span className="block text-indigo-600">EnrollEase</span>
              </motion.h1>

              <motion.p
                variants={reveal}
                initial="initial"
                animate="animate"
                className="mt-5 text-base md:text-lg text-neutral-600 max-w-2xl"
              >
                Browse courses, enroll instantly, track progress, and let admins manage capacity — all in one place.
              </motion.p>

              <motion.div variants={reveal} initial="initial" animate="animate" className="mt-8">
                <Link
                  to="/courses"
                  className="inline-flex items-center rounded-xl px-6 py-3 text-base font-medium bg-indigo-600 text-white hover:bg-indigo-500 shadow"
                >
                  Explore Courses
                </Link>
              </motion.div>
            </div>

            {/* Floating Feature Cards */}
            <div className="hidden md:block">
              {[
                {
                  title: "Browse Courses",
                  description: "View schedules, faculty details, and filter to find what fits you best.",
                  icon: <BookOpen className="h-6 w-6 text-indigo-600 mb-2" />,
                  position: "absolute left-8 top-12",
                  index: 0,
                },
                {
                  title: "Instant Enrollment",
                  description: "One-click enroll with real-time seat confirmation and waitlist options.",
                  icon: <UserCheck className="h-6 w-6 text-indigo-600 mb-2" />,
                  position: "absolute right-0 top-16",
                  index: 1,
                },
                {
                  title: "Track Progress",
                  description: "Monitor attendance, assignments, and grades with a user-friendly dashboard.",
                  icon: <ClipboardList className="h-6 w-6 text-indigo-600 mb-2" />,
                  position: "absolute left-16 bottom-8",
                  index: 2,
                },
                {
                  title: "Admin Management",
                  description: "Control course capacity, manage students, and export enrollment analytics.",
                  icon: <Users className="h-6 w-6 text-indigo-600 mb-2" />,
                  position: "absolute right-10 bottom-8",
                  index: 3,
                },
              ].map(({ title, description, icon, position, index }) => (
                <motion.div
                  key={title}
                  custom={index}
                  variants={float}
                  initial="initial"
                  animate="animate"
                  className={`${position} bg-white rounded-2xl shadow-md border border-neutral-100 w-64 p-4`}
                >
                  {icon}
                  <h3 className="font-semibold text-sm">{title}</h3>
                  <p className="text-xs text-neutral-600 mt-1">{description}</p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* How It Works */}
          <section className="relative max-w-6xl mx-auto mt-24 text-center px-6">
            <motion.div
              className="absolute top-10 left-0 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30"
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.4, 0.3] }}
              transition={{ duration: 8, repeat: Infinity }}
            />
            <motion.div
              className="absolute bottom-0 right-0 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30"
              animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.35, 0.2] }}
              transition={{ duration: 10, repeat: Infinity }}
            />

            <motion.h2
              className="text-3xl font-bold text-indigo-800 mb-12 relative"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              How It Works
            </motion.h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
              {steps.map((step, idx) => (
                <motion.div
                  key={idx}
                  className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center text-center border border-gray-100 hover:shadow-2xl transition"
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: idx * 0.25, ease: "easeOut" }}
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="text-indigo-600 mb-4">{step.icon}</div>
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </motion.div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </motion.div>
  );
}
