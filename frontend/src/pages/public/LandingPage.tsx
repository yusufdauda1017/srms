import { ArrowRight, Check, Users, BarChart3, Lock, Zap, GraduationCap, Menu, X } from "lucide-react";
import { ThemeToggle } from "@components/ThemeToggle";
import { useState } from "react";

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Features", href: "#features" },
    { label: "Security", href: "#security" },
    { label: "Pricing", href: "#pricing" },
    { label: "Docs", href: "#docs" },
  ];

  const features = [
    {
      icon: Users,
      title: "Multi-Institution Management",
      description: "Manage multiple institutions from one centralized platform with complete data isolation"
    },
    {
      icon: BarChart3,
      title: "Real-Time Analytics",
      description: "Track student progress, enrollment metrics, and institutional performance with visual dashboards"
    },
    {
      icon: Lock,
      title: "Enterprise Security",
      description: "Bank-level encryption and role-based access control to protect sensitive student data"
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Optimized performance ensuring instant access to student records and data"
    }
  ];

  const institutions = [
    { name: "Gombe State University", initials: "GSU" },
    { name: "Federal University of Kashere", initials: "FUK" },
    { name: "Abubakar Tafawa Balewa University", initials: "ATBU" },
  ];

  const testimonials = [
    {
      text: "StudyVault transformed how we manage student records. What used to take days now takes minutes.",
      author: "Dr. Ahmed Musa",
      role: "Registrar, Gombe State University",
    },
    {
      text: "The multi-tenant architecture is perfect for our institution. Complete privacy and security.",
      author: "Prof. Ngozi Okafor",
      role: "Head of Administration",
    },
    {
      text: "Intuitive, reliable, and professional. Our staff loved it immediately.",
      author: "Mallam Hassan Ilka",
      role: "Director, Records",
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              StudyVault
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <button
              onClick={() => window.location.href = "http://gsu.localhost:3111"}
              className="hidden md:block px-6 py-2 text-sm font-medium bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition"
            >
              Get Started
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <div className="px-6 py-4 space-y-4">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600"
                >
                  {link.label}
                </a>
              ))}
              <button
                onClick={() => window.location.href = "http://gsu.localhost:3111"}
                className="w-full px-6 py-2 text-sm font-medium bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Announcement Badge */}
      <section className="pt-12 pb-0">
        <div className="flex justify-center">
          <span className="px-4 py-2 text-sm font-medium bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full border border-blue-200 dark:border-blue-800">
            🚀 New: AI-Powered Academic Analytics
          </span>
        </div>
      </section>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 lg:py-28">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Hero */}
          <div className="space-y-8">
            <div className="space-y-6">
              <h1 className="text-5xl lg:text-5xl font-bold text-slate-900 dark:text-white leading-tight mb-3">
                Manage Student Records{" "}
                <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mt-3">
                  The Modern Way
                </span>
              </h1>
              <p className="text-lg lg:text-xl text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                StudyVault helps African universities manage student records, academic progress, and institutional analytics with enterprise-grade security.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={() => window.location.href = "http://gsu.localhost:3111"}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition flex items-center gap-2 justify-center"
              >
                Start Managing Records <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
                className="px-8 py-4 border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                See Features
              </button>
            </div>

            {/* Trust Logos */}
            <div className="pt-8 border-t border-slate-200 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 font-medium">
                Trusted by universities across Nigeria
              </p>
              <div className="flex flex-wrap gap-4 md:gap-8">
                {institutions.map((inst) => (
                  <div key={inst.initials} className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">{inst.initials[0]}</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{inst.initials}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Hero - Dashboard Visual */}
          <div className="relative hidden lg:block">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 blur-3xl opacity-20 rounded-3xl"></div>
            
            <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 space-y-6">
              
              {/* Dashboard Header */}
              <div className="flex justify-between items-center pb-6 border-b border-slate-200 dark:border-slate-700">
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white">
                  Institution Dashboard
                </h3>
                <span className="text-sm text-green-600 dark:text-green-400 font-medium flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-600 dark:bg-green-400 rounded-full"></span>
                  Live
                </span>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800">
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Students</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">3,250</p>
                </div>
                <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800">
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Courses</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">120</p>
                </div>
                <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800">
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Graduates</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">850</p>
                </div>
              </div>

              {/* Chart Visualization */}
              <div className="h-40 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-700 dark:to-slate-600 rounded-xl flex items-end justify-center gap-2 p-4">
                {[40, 60, 30, 80, 50, 90, 70].map((height, i) => (
                  <div
                    key={i}
                    className="w-3 bg-gradient-to-t from-blue-600 to-purple-600 rounded-t-sm opacity-80"
                    style={{ height: `${height}%` }}
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-4">
            Powerful Features
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Everything you need to manage student records efficiently
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div
                key={i}
                className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-slate-200 dark:border-slate-700 hover:shadow-lg transition hover:border-slate-300 dark:hover:border-slate-600"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-12 text-center">
            Enterprise-Grade Security
          </h2>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-4">
              {[
                "End-to-end encryption for all data",
                "ISO 27001 certified infrastructure",
                "Role-based access control (RBAC)",
                "Audit logs for compliance",
                "99.9% uptime SLA",
                "GDPR & CCPA compliant"
              ].map((item, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <Check className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  <p className="text-slate-700 dark:text-slate-300">{item}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8">
              <div className="flex items-start gap-4 mb-6">
                <Lock className="w-8 h-8 text-blue-600 flex-shrink-0" />
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    Your Data. Protected.
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Every student record is encrypted at rest and in transit
                  </p>
                </div>
              </div>
              <div className="bg-slate-100 dark:bg-slate-700 rounded-lg p-4 font-mono text-xs text-slate-600 dark:text-slate-300 overflow-x-auto">
                <div className="text-green-600">✓ AES-256 encryption</div>
                <div className="text-green-600">✓ TLS 1.3 transport</div>
                <div className="text-green-600">✓ Database isolation</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-12 text-center">
          Trusted by Academic Leaders
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-slate-200 dark:border-slate-700"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, j) => (
                  <span key={j} className="text-yellow-400">★</span>
                ))}
              </div>
              <p className="text-slate-700 dark:text-slate-300 mb-6 italic">
                "{testimonial.text}"
              </p>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {testimonial.author}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {testimonial.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 py-20">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-8">
          <h2 className="text-4xl lg:text-5xl font-bold text-white">
            Ready to Transform Student Record Management?
          </h2>
          <p className="text-lg text-blue-100 max-w-2xl mx-auto">
            Join universities across Africa using StudyVault to streamline academic operations
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button
              onClick={() => window.location.href = "http://gsu.localhost:3111"}
              className="px-10 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition shadow-lg"
            >
              Start Free Trial
            </button>
            <button
              onClick={() => document.getElementById("security")?.scrollIntoView({ behavior: "smooth" })}
              className="px-10 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition"
            >
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-white">StudyVault</span>
              </div>
              <p className="text-sm">Modern student record management for African universities.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition">Features</a></li>
                <li><a href="#security" className="hover:text-white transition">Security</a></li>
                <li><a href="#" className="hover:text-white transition">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">About</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm">© 2026 StudyVault. All rights reserved.</p>
            <div className="flex gap-6 mt-4 md:mt-0 text-sm">
              <a href="#" className="hover:text-white transition">Twitter</a>
              <a href="#" className="hover:text-white transition">LinkedIn</a>
              <a href="#" className="hover:text-white transition">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
