import React, { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  // Animation variants
  const headerVariants = {
    hidden: { y: -100, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1, 
      transition: { 
        duration: 0.6, 
        ease: "easeOut" 
      } 
    }
  };

  const navItemVariants = {
    hover: { 
      scale: 1.05, 
      y: -2,
      transition: { 
        duration: 0.2, 
        ease: "easeOut" 
      } 
    },
    tap: { scale: 0.95 }
  };

  const buttonVariants = {
    hover: { 
      scale: 1.05,
      boxShadow: "0 8px 15px rgba(0,0,0,0.1)",
      transition: { 
        duration: 0.3,
        ease: "easeOut"
      } 
    },
    tap: { scale: 0.95 }
  };

  const mobileMenuVariants = {
    hidden: { 
      height: 0, 
      opacity: 0,
      transition: { 
        duration: 0.3, 
        ease: "easeInOut" 
      }
    },
    visible: { 
      height: "auto", 
      opacity: 1,
      transition: { 
        duration: 0.3, 
        ease: "easeInOut" 
      }
    }
  };

  const mobileItemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.3,
        ease: "easeOut"
      }
    })
  };

  const NavItem = ({ to, children, end = false }) => (
    <motion.div
      variants={navItemVariants}
      whileHover="hover"
      whileTap="tap"
    >
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) =>
          `block px-3 py-2 text-base font-medium transition-colors rounded-md ${
            isActive ? "text-indigo-700 bg-indigo-50" : "text-gray-700 hover:text-indigo-700 hover:bg-indigo-50"
          }`
        }
      >
        {children}
      </NavLink>
    </motion.div>
  );

  return (
    <motion.header
      variants={headerVariants}
      initial="hidden"
      animate="visible"
      className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm"
    >
      <nav className="max-w-7xl mx-auto px-4 md:px-6 h-18 flex items-center justify-between">
        {/* Brand - keeping your original logo animation */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.2 }}
        >
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              initial={{ rotate: 0 }}
              whileHover={{ rotate: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="h-6 w-6 grid grid-cols-2 grid-rows-2 gap-0.5"
            >
              <span className="block rounded bg-indigo-600" />
              <span className="block rounded bg-indigo-300" />
              <span className="block rounded bg-indigo-300" />
              <span className="block rounded bg-indigo-600" />
            </motion.div>
            <motion.span 
              className="text-xl font-semibold text-neutral-900 select-none"
              whileHover={{ color: "#4f46e5" }}
              transition={{ duration: 0.2 }}
            >
              EnrollEase
            </motion.span>
          </Link>
        </motion.div>

        {/* Desktop Links */}
        <motion.div 
          className="hidden md:flex gap-4"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <NavItem to="/courses" end>
            Courses
          </NavItem>
          <NavItem to="/dashboard">
            Dashboard
          </NavItem>
          <NavItem to="/info">
            Learn More
          </NavItem>
        </motion.div>

        {/* Right side */}
        <motion.div 
          className="hidden md:flex items-center gap-4"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <motion.div
            variants={navItemVariants}
            whileHover="hover"
            whileTap="tap"
          >
            <Link
              to="/signin"
              className="text-base text-gray-700 hover:text-indigo-700 px-3 py-2 rounded-md transition-colors"
            >
              Sign in
            </Link>
          </motion.div>
          <motion.div
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
          >
            <Link
              to="/signup"
              className="bg-indigo-600 text-white rounded-md px-4 py-2 transition hover:bg-indigo-700 shadow-md"
            >
              Join Now
            </Link>
          </motion.div>
        </motion.div>

        {/* Mobile menu button */}
        <div className="md:hidden">
          <motion.button
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="p-2 rounded-md hover:bg-gray-100"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </motion.div>
          </motion.button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {open && (
            <motion.div
              variants={mobileMenuVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="md:hidden bg-white border-t border-gray-200 absolute top-full left-0 w-full shadow-lg"
            >
              <div className="flex flex-col px-4 py-3 space-y-1">
                {[
                  { to: "/courses", label: "Courses" },
                  { to: "/dashboard", label: "Dashboard" },
                  { to: "/info", label: "Learn More" }
                ].map((item, index) => (
                  <motion.div
                    key={item.to}
                    variants={mobileItemVariants}
                    initial="hidden"
                    animate="visible"
                    custom={index}
                  >
                    <Link
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className="block px-3 py-2 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
                
                <motion.hr 
                  className="border-t border-gray-200 my-2"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.3, duration: 0.3 }}
                />
                
                {[
                  { to: "/signin", label: "Sign in", style: "block px-3 py-2 rounded-md text-gray-700 hover:bg-gray-100" },
                  { to: "/signup", label: "Join Now", style: "block px-3 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700" }
                ].map((item, index) => (
                  <motion.div
                    key={item.to}
                    variants={mobileItemVariants}
                    initial="hidden"
                    animate="visible"
                    custom={index + 3}
                  >
                    <Link
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className={`${item.style} transition-colors`}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
}
