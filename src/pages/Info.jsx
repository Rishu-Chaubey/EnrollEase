import React from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Users,
  GraduationCap,
  CheckCircle,
  Star,
  ArrowRight,
  Github,
  Linkedin,
  Mail,
  Code,
  Database,
  Shield,
  Zap,
  Heart,
  Coffee,
  MapPin,
  Calendar,
  ExternalLink,
  User,
  Globe,
  Smartphone,
  Monitor,
  Clock,
  Award,
  Target,
  Lightbulb,
  Cpu,
  Wrench,
  PaintBucket,
  Bot,
  Layers,
  FileCode
} from "lucide-react";

// Animation variants
const pageVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.8,
      ease: "easeOut",
      staggerChildren: 0.2,
      delayChildren: 0.3
    }
  }
};

const sectionVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" }
  }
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
    scale: 1.03,
    y: -8,
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
    transition: { duration: 0.3 }
  }
};

const buttonVariants = {
  hover: { 
    scale: 1.05, 
    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
    transition: { duration: 0.2 } 
  },
  tap: { scale: 0.95, transition: { duration: 0.1 } }
};

export default function Info() {
  return (
    <motion.div
      className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50"
      variants={pageVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Hero Section */}
      <HeroSection />

      {/* How It Works Section */}
      <HowItWorksSection />

      {/* Features Section */}
      <FeaturesSection />

      {/* Projects Section */}
      <ProjectsSection />

      {/* Tech Stack Section */}
      <TechStackSection />

      {/* About the Developer Section */}
      <AboutDeveloperSection />

      {/* CTA Section */}
      <CTASection />
    </motion.div>
  );
}

function HeroSection() {
  return (
    <motion.section
      className="pt-32 pb-20 px-8"
      variants={sectionVariants}
    >
      <div className="max-w-6xl mx-auto text-center">
        <motion.div
          className="mb-8"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 1, type: "spring", bounce: 0.3 }}
        >
          <div className="w-24 h-24 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <GraduationCap className="w-12 h-12 text-white" />
          </div>
        </motion.div>

        <motion.h1
          className="text-6xl md:text-8xl font-black text-gray-900 mb-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          <motion.span 
            className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-transparent bg-clip-text"
            animate={{ 
              backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] 
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity, 
              ease: "linear" 
            }}
          >
            EnrollEase
          </motion.span>
        </motion.h1>

        <motion.p
          className="text-2xl md:text-3xl text-gray-600 mb-10 max-w-4xl mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          Transform education management with our modern, intuitive platform designed for 
          <motion.span 
            className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 font-semibold"
            whileHover={{ scale: 1.05 }}
          >
            {" "}seamless course enrollment
          </motion.span>
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row gap-6 justify-center items-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.8 }}
        >
          <motion.button
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-10 py-5 rounded-2xl font-bold text-xl shadow-xl hover:shadow-2xl flex items-center gap-3 group"
            onClick={() => window.location.href = '/courses'}
          >
            Start Exploring
            <motion.div
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </motion.div>
          </motion.button>
          
          <motion.button
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            className="border-3 border-indigo-600 text-indigo-600 px-10 py-5 rounded-2xl font-bold text-xl hover:bg-indigo-50 flex items-center gap-3"
            onClick={() => document.getElementById('how-it-works').scrollIntoView({ behavior: 'smooth' })}
          >
            <BookOpen className="w-6 h-6" />
            Discover How
          </motion.button>
        </motion.div>
      </div>
    </motion.section>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      icon: <User className="w-10 h-10" />,
      title: "Create Account",
      description: "Sign up securely as a student or admin with our robust authentication system powered by Supabase.",
      color: "from-indigo-500 to-indigo-600",
      delay: 0.1
    },
    {
      icon: <BookOpen className="w-10 h-10" />,
      title: "Explore Courses",
      description: "Browse our comprehensive course catalog with detailed descriptions, faculty info, and schedules.",
      color: "from-purple-500 to-purple-600",
      delay: 0.2
    },
    {
      icon: <CheckCircle className="w-10 h-10" />,
      title: "Enroll & Learn",
      description: "Seamlessly enroll in courses and manage your academic journey through our intuitive dashboards.",
      color: "from-pink-500 to-pink-600",
      delay: 0.3
    }
  ];

  return (
    <motion.section
      id="how-it-works"
      className="py-24 px-8 bg-white"
      variants={sectionVariants}
    >
      <div className="max-w-7xl mx-auto">
        <motion.div className="text-center mb-20" variants={sectionVariants}>
          <motion.h2 
            className="text-5xl md:text-6xl font-black text-gray-900 mb-6"
            whileHover={{ scale: 1.02 }}
          >
            How It Works
          </motion.h2>
          <motion.p 
            className="text-2xl text-gray-600 max-w-3xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Three simple steps to revolutionize your educational experience
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              className="relative group"
              variants={cardVariants}
              whileHover="hover"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: step.delay, duration: 0.6 }}
            >
              <div className="bg-white rounded-3xl p-10 shadow-xl border border-gray-100 text-center h-full relative overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-5 rounded-3xl`} />
                
                <motion.div 
                  className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 bg-gradient-to-br ${step.color} text-white shadow-2xl`}
                  whileHover={{ 
                    rotate: 360,
                    scale: 1.1
                  }}
                  transition={{ duration: 0.6 }}
                >
                  {step.icon}
                </motion.div>
                
                <motion.div 
                  className="text-4xl font-black mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-transparent bg-clip-text"
                  whileHover={{ scale: 1.1 }}
                >
                  {String(index + 1).padStart(2, '0')}
                </motion.div>
                
                <h3 className="text-2xl font-bold text-gray-900 mb-6">{step.title}</h3>
                <p className="text-gray-600 text-lg leading-relaxed">{step.description}</p>
              </div>
              
              {index < steps.length - 1 && (
                <motion.div 
                  className="hidden md:block absolute top-1/2 -right-6 w-12 h-12 transform -translate-y-1/2"
                  animate={{ x: [0, 10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <ArrowRight className="w-12 h-12 text-indigo-300" />
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

function FeaturesSection() {
  const features = [
    {
      icon: <Shield className="w-10 h-10" />,
      title: "Enterprise Security",
      description: "Bank-level security with Supabase authentication and encrypted data storage.",
      color: "bg-indigo-100 text-indigo-600"
    },
    {
      icon: <Zap className="w-10 h-10" />,
      title: "Lightning Performance",
      description: "Optimized React architecture delivering sub-second response times.",
      color: "bg-yellow-100 text-yellow-600"
    },
    {
      icon: <Database className="w-10 h-10" />,
      title: "Real-time Sync",
      description: "Live data synchronization ensures everyone sees updates instantly.",
      color: "bg-green-100 text-green-600"
    },
    {
      icon: <Monitor className="w-10 h-10" />,
      title: "Admin Control Center",
      description: "Comprehensive dashboard for managing courses, students, and analytics.",
      color: "bg-purple-100 text-purple-600"
    },
    {
      icon: <Smartphone className="w-10 h-10" />,
      title: "Mobile-First Design",
      description: "Responsive interface that works flawlessly on all devices.",
      color: "bg-blue-100 text-blue-600"
    },
    {
      icon: <Star className="w-10 h-10" />,
      title: "Premium Experience",
      description: "Smooth animations and intuitive interactions for delightful UX.",
      color: "bg-pink-100 text-pink-600"
    }
  ];

  return (
    <motion.section
      className="py-24 px-8 bg-gradient-to-br from-gray-50 via-white to-indigo-50"
      variants={sectionVariants}
    >
      <div className="max-w-7xl mx-auto">
        <motion.div className="text-center mb-20" variants={sectionVariants}>
          <motion.h2 
            className="text-5xl md:text-6xl font-black text-gray-900 mb-6"
            whileHover={{ scale: 1.02 }}
          >
            Powerful Features
          </motion.h2>
          <motion.p 
            className="text-2xl text-gray-600 max-w-3xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Everything you need for modern education management
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 group"
              variants={cardVariants}
              whileHover="hover"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              <motion.div 
                className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${feature.color} group-hover:scale-110 transition-transform duration-300`}
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                {feature.icon}
              </motion.div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-indigo-600 transition-colors">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-lg leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

function ProjectsSection() {
  const projects = [
    {
      name: "WebDev Journey",
      description: "Comprehensive web development tutorials and projects using HTML, CSS, JavaScript - well-explained code and exercises for learners.",
      tech: "HTML • CSS • JavaScript • React",
      url: "https://github.com/Rishu-Chaubey/WebDev-Journey",
      icon: <Code className="w-8 h-8" />,
      color: "from-blue-500 to-cyan-500"
    },
    {
      name: "Arduino IoT Collection",
      description: "Complete Arduino & ESP8266 IoT projects collection with code, wiring diagrams, and step-by-step guides for beginners to advanced users.",
      tech: "Arduino • ESP8266 • IoT • C++",
      url: "https://github.com/Rishu-Chaubey/Arduino-esp8266-IoT-Collection",
      icon: <Cpu className="w-8 h-8" />,
      color: "from-green-500 to-emerald-500"
    },
    {
      name: "Human Following Robot",
      description: "Autonomous robot using Arduino, IR and ultrasonic sensors, and motor driver to detect and follow people by responding to their presence and movement.",
      tech: "Arduino • C++ • Sensors • Robotics",
      url: "https://github.com/Rishu-Chaubey/Human_Following_Robot",
      icon: <Bot className="w-8 h-8" />,
      color: "from-purple-500 to-violet-500"
    },
    {
      name: "React Native Apps",
      description: "Collection of two Expo React Native apps: a ToDo app for task management and a Weather app providing local weather information.",
      tech: "React Native • Expo • JavaScript",
      url: "https://github.com/Rishu-Chaubey/my-react-native-apps",
      icon: <Smartphone className="w-8 h-8" />,
      color: "from-pink-500 to-rose-500"
    },
    {
      name: "Portfolio App",
      description: "A sleek, modern portfolio app built with React to showcase projects, skills, and professional achievements. Fully customizable and responsive.",
      tech: "React • CSS • JavaScript • Responsive",
      url: "https://github.com/Rishu-Chaubey/PortFolio-App",
      icon: <User className="w-8 h-8" />,
      color: "from-indigo-500 to-blue-500"
    },
    {
      name: "Python Scripts Collection",
      description: "Collection of straightforward Python scripts showcasing basic utilities, examples, and common programming tasks for learning and automation.",
      tech: "Python • Automation • Utilities",
      url: "https://github.com/Rishu-Chaubey/Simple-Python-Scripts",
      icon: <FileCode className="w-8 h-8" />,
      color: "from-yellow-500 to-orange-500"
    }
  ];

  return (
    <motion.section
      className="py-24 px-8 bg-white"
      variants={sectionVariants}
    >
      <div className="max-w-7xl mx-auto">
        <motion.div className="text-center mb-20" variants={sectionVariants}>
          <motion.h2 
            className="text-5xl md:text-6xl font-black text-gray-900 mb-6"
            whileHover={{ scale: 1.02 }}
          >
            Featured Projects
          </motion.h2>
          <motion.p 
            className="text-2xl text-gray-600 max-w-3xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Real-world applications showcasing coding skills and innovation
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {projects.map((project, index) => (
            <motion.a
              key={index}
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block"
              variants={cardVariants}
              whileHover="hover"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 h-full relative overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-br ${project.color} opacity-5 rounded-3xl`} />
                
                <motion.div 
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 bg-gradient-to-br ${project.color} text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.6 }}
                >
                  {project.icon}
                </motion.div>
                
                <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-indigo-600 transition-colors">
                  {project.name}
                </h3>
                
                <p className="text-gray-600 text-lg leading-relaxed mb-4">
                  {project.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                    {project.tech}
                  </span>
                  <motion.div
                    className="flex items-center gap-2 text-indigo-600 font-medium"
                    whileHover={{ x: 5 }}
                  >
                    <span>View Code</span>
                    <ExternalLink className="w-4 h-4" />
                  </motion.div>
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

function TechStackSection() {
  const technologies = [
    { name: "React", color: "bg-blue-100 text-blue-600" },
    { name: "Supabase", color: "bg-green-100 text-green-600" },
    { name: "Framer Motion", color: "bg-purple-100 text-purple-600" },
    { name: "Tailwind CSS", color: "bg-cyan-100 text-cyan-600" },
    { name: "JavaScript", color: "bg-yellow-100 text-yellow-600" },
    { name: "PostgreSQL", color: "bg-indigo-100 text-indigo-600" },
    { name: "React Router", color: "bg-red-100 text-red-600" },
    { name: "Lucide Icons", color: "bg-orange-100 text-orange-600" }
  ];

  return (
    <motion.section
      className="py-24 px-8 bg-gradient-to-br from-gray-50 via-white to-indigo-50"
      variants={sectionVariants}
    >
      <div className="max-w-6xl mx-auto text-center">
        <motion.h2 
          className="text-5xl font-black text-gray-900 mb-6"
          whileHover={{ scale: 1.02 }}
        >
          Built with Modern Tech
        </motion.h2>
        <motion.p 
          className="text-2xl text-gray-600 mb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Powered by industry-leading technologies
        </motion.p>
        
        <div className="flex flex-wrap justify-center gap-4">
          {technologies.map((tech, index) => (
            <motion.span
              key={tech.name}
              className={`px-6 py-3 rounded-2xl font-bold text-lg ${tech.color} shadow-lg cursor-pointer`}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
              whileHover={{ 
                scale: 1.1, 
                y: -5,
                boxShadow: "0 10px 25px rgba(0,0,0,0.1)"
              }}
              whileTap={{ scale: 0.95 }}
            >
              {tech.name}
            </motion.span>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

function AboutDeveloperSection() {
  const achievements = [
    { icon: <GraduationCap className="w-6 h-6" />, text: "Electronics & Telecommunication Engineering Student" },
    { icon: <Code className="w-6 h-6" />, text: "Full-Stack Developer & Hardware Enthusiast" },
    { icon: <Wrench className="w-6 h-6" />, text: "Intern at Tantraniketan Robotics Studio" },
    { icon: <Target className="w-6 h-6" />, text: "IoT & Embedded Systems Specialist" }
  ];

  const codingProjects = [
    { name: "WebDev Journey", tech: "HTML, CSS, JavaScript, React", icon: <Code className="w-5 h-5" /> },
    { name: "Portfolio App", tech: "React & Modern CSS", icon: <User className="w-5 h-5" /> },
    { name: "React Native Apps", tech: "Mobile Development", icon: <Smartphone className="w-5 h-5" /> },
    { name: "Python Scripts", tech: "Automation & Utilities", icon: <FileCode className="w-5 h-5" /> }
  ];

  return (
    <motion.section
      className="py-24 px-8 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600"
      variants={sectionVariants}
    >
      <div className="max-w-6xl mx-auto">
        <motion.div className="text-center mb-16" variants={sectionVariants}>
          <motion.h2 
            className="text-5xl md:text-6xl font-black text-white mb-6"
            whileHover={{ scale: 1.02 }}
          >
            Meet the Developer
          </motion.h2>
          <motion.p 
            className="text-2xl text-indigo-100 max-w-3xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Passionate about blending hardware and software for impactful solutions
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Profile Card */}
          <motion.div
            className="bg-white/10 backdrop-blur-lg rounded-3xl p-10 text-white shadow-2xl border border-white/20"
            variants={cardVariants}
            whileHover="hover"
          >
            <motion.div 
              className="flex items-center gap-6 mb-8"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <motion.div 
                className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.8 }}
              >
                <Cpu className="w-12 h-12 text-white" />
              </motion.div>
              <div>
                <h3 className="text-3xl font-bold">Rishu Chaubey</h3>
                <p className="text-xl text-indigo-200">Electronics & Telecom Engineer</p>
                <motion.div 
                  className="flex items-center gap-2 mt-2"
                  whileHover={{ scale: 1.05 }}
                >
                  <MapPin className="w-5 h-5" />
                  <span>Mumbai</span>
                </motion.div>
              </div>
            </motion.div>

            <motion.p 
              className="text-xl text-indigo-100 leading-relaxed mb-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              🎓 A passionate Electronics & Telecommunication Engineering student driven by the vision of blending hardware and software to build impactful tech solutions. Currently expanding knowledge through online courses with focus on programming, web development, UI/UX design, AI/ML, and 3D modeling.
            </motion.p>

            <div className="space-y-4 mb-10">
              {achievements.map((achievement, index) => (
                <motion.div
                  key={index}
                  className="flex items-center gap-4"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  whileHover={{ scale: 1.05, x: 10 }}
                >
                  <div className="text-indigo-200">
                    {achievement.icon}
                  </div>
                  <span className="text-lg">{achievement.text}</span>
                </motion.div>
              ))}
            </div>

            <div className="flex gap-4">
              <motion.a
                href="https://github.com/Rishu-Chaubey"
                target="_blank"
                rel="noopener noreferrer"
                className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center hover:bg-white/30 transition-colors backdrop-blur-sm"
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
              >
                <Github className="w-7 h-7" />
              </motion.a>
              <motion.a
                href="https://www.linkedin.com/in/rishuchaubey"
                target="_blank"
                rel="noopener noreferrer"
                className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center hover:bg-white/30 transition-colors backdrop-blur-sm"
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
              >
                <Linkedin className="w-7 h-7" />
              </motion.a>
              <motion.a
                href="mailto:rishulallan02@gmail.com"
                className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center hover:bg-white/30 transition-colors backdrop-blur-sm"
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
              >
                <Mail className="w-7 h-7" />
              </motion.a>
            </div>
          </motion.div>

          {/* Projects & Journey */}
          <motion.div 
            className="space-y-8"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <motion.div 
              className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20"
              whileHover={{ scale: 1.02 }}
            >
              <h4 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <Lightbulb className="w-8 h-8 text-indigo-200" />
                Coding Projects
              </h4>
              <div className="space-y-4">
                {codingProjects.map((project, index) => (
                  <motion.div 
                    key={index}
                    className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    whileHover={{ x: 10, backgroundColor: "rgba(255, 255, 255, 0.1)" }}
                  >
                    <div className="text-indigo-200">
                      {project.icon}
                    </div>
                    <div>
                      <p className="font-bold text-white">{project.name}</p>
                      <p className="text-indigo-200 text-sm">{project.tech}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div 
              className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20"
              whileHover={{ scale: 1.02 }}
            >
              <h4 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <Coffee className="w-8 h-8 text-indigo-200" />
                Current Focus
              </h4>
              <div className="space-y-4">
                {[
                  "🔧 DevOps & Embedded Systems at Tantraniketan Robotics",
                  "💻 Mastering React, Python, Java, JavaScript, PHP, C#",
                  "🎨 UI/UX Design with Figma & Adobe Creative Suite",
                  "🤖 AI/ML, REST APIs, and 3D Modeling with Blender"
                ].map((focus, index) => (
                  <motion.p 
                    key={index}
                    className="text-indigo-100 flex items-start gap-2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                    whileHover={{ x: 5 }}
                  >
                    {focus}
                  </motion.p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}

function CTASection() {
  return (
    <motion.section
      className="py-24 px-8 bg-gradient-to-br from-gray-900 via-indigo-900 to-purple-900"
      variants={sectionVariants}
    >
      <div className="max-w-5xl mx-auto text-center text-white">
        <motion.h2
          className="text-6xl md:text-7xl font-black mb-8"
          variants={sectionVariants}
          whileHover={{ scale: 1.02 }}
        >
          Ready to Begin?
        </motion.h2>
        <motion.p
          className="text-2xl mb-12 text-indigo-200 max-w-3xl mx-auto"
          variants={sectionVariants}
        >
          Join thousands of students and educators transforming their learning experience
        </motion.p>
        
        <motion.div
          className="flex flex-col sm:flex-row gap-6 justify-center"
          variants={sectionVariants}
        >
          <motion.button
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-12 py-6 rounded-2xl font-bold text-2xl shadow-2xl flex items-center justify-center gap-3 group"
            onClick={() => window.location.href = '/signup'}
          >
            Start Your Journey
            <motion.div
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <ArrowRight className="w-7 h-7 group-hover:translate-x-1 transition-transform" />
            </motion.div>
          </motion.button>
          
          <motion.a
            href="https://github.com/Rishu-Chaubey/EnrollEase"
            target="_blank"
            rel="noopener noreferrer"
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            className="border-3 border-white text-white px-12 py-6 rounded-2xl font-bold text-2xl hover:bg-white/10 flex items-center justify-center gap-3 backdrop-blur-sm"
          >
            <Github className="w-7 h-7" />
            Source Code
            <ExternalLink className="w-5 h-5" />
          </motion.a>
        </motion.div>

        <motion.div
          className="mt-16 flex items-center justify-center gap-3 text-indigo-300"
          variants={sectionVariants}
          whileHover={{ scale: 1.05 }}
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Heart className="w-6 h-6 text-pink-400" />
          </motion.div>
          <span className="text-xl">Crafted with passion for the education community</span>
        </motion.div>
      </div>
    </motion.section>
  );
}
