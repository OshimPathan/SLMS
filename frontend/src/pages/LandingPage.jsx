import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Search, Shield, Users, Zap, CheckCircle2, ArrowRight, Menu, X,
  Download, MessageSquarePlus, Bell, BarChart3, Clock, Star, Globe, Library,
  UserPlus, Mail, Phone, MapPin, Heart,
  Sparkles, GraduationCap, Layers, Play, Quote,
} from 'lucide-react';
import SmartLibLogo from '../components/ui/SmartLibLogo';
import { useAuth } from '../context/AuthContext';

/* ─── Data ──────────────────────────────────────────────────────────────── */

const NAV_LINKS = [
  { label: 'Home',        href: '#home' },
  { label: 'Features',    href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Browse',      href: '/books' },
  { label: 'About',       href: '#about' },
];

const FEATURES = [
  { icon: BookOpen,          title: 'Vast Book Catalog',       desc: 'Browse thousands of physical and digital books across every discipline and category.', color: 'blue' },
  { icon: Download,          title: 'E-Book Downloads',        desc: 'Download PDF editions instantly for offline study — no waiting, no queues.', color: 'cyan' },
  { icon: Search,            title: 'Intelligent Search',      desc: 'Find any book by title, author, ISBN, or tags with blazing-fast full-text search.', color: 'violet' },
  { icon: MessageSquarePlus, title: 'Book Suggestions',        desc: 'Suggest titles you need, upvote others\' picks, and get notified when they arrive.', color: 'amber' },
  { icon: Bell,              title: 'Smart Notifications',     desc: 'Automated alerts for due dates, fines, availability changes, and suggestion updates.', color: 'rose' },
  { icon: Shield,            title: 'Role-Based Access',       desc: 'Tailored dashboards for Students, Staff, and Administrators — everyone gets exactly what they need.', color: 'emerald' },
  { icon: BarChart3,         title: 'Analytics & Reports',     desc: 'Visual dashboards with borrowing trends, popular titles, and usage insights.', color: 'indigo' },
  { icon: Clock,             title: 'Live Availability',       desc: 'Real-time stock status with expected return dates for checked-out copies.', color: 'teal' },
  { icon: UserPlus,          title: 'Effortless Onboarding',   desc: 'Administrators create accounts in seconds — members log in and start using immediately.', color: 'pink' },
];

const FEATURE_COLORS = {
  blue:    { bg: 'bg-blue-50',    border: 'border-blue-100',    text: 'text-blue-600'    },
  cyan:    { bg: 'bg-cyan-50',    border: 'border-cyan-100',    text: 'text-cyan-600'    },
  violet:  { bg: 'bg-violet-50',  border: 'border-violet-100',  text: 'text-violet-600'  },
  amber:   { bg: 'bg-amber-50',   border: 'border-amber-100',   text: 'text-amber-600'   },
  rose:    { bg: 'bg-rose-50',    border: 'border-rose-100',    text: 'text-rose-600'    },
  emerald: { bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-600' },
  indigo:  { bg: 'bg-indigo-50',  border: 'border-indigo-100',  text: 'text-indigo-600'  },
  teal:    { bg: 'bg-teal-50',    border: 'border-teal-100',    text: 'text-teal-600'    },
  pink:    { bg: 'bg-pink-50',    border: 'border-pink-100',    text: 'text-pink-600'    },
};

const STEPS = [
  { step: '01', title: 'Get Your Account',   desc: 'Contact the library or register online. Your admin creates your profile with secure credentials.', icon: UserPlus },
  { step: '02', title: 'Discover Books',      desc: 'Search the catalog by title, author, or category. Check availability and read descriptions.', icon: Search },
  { step: '03', title: 'Borrow or Download',  desc: 'Pick up a physical copy at the desk, or download the e-book PDF in one click.', icon: Download },
  { step: '04', title: 'Suggest & Engage',    desc: 'Can\'t find a book? Suggest it. Upvote community picks. Get notified when it arrives.', icon: MessageSquarePlus },
];

const STATS = [
  { value: '10,000+', label: 'Books Available',  icon: BookOpen },
  { value: '5,000+',  label: 'Digital E-Books',  icon: Download },
  { value: '1,000+',  label: 'Active Members',   icon: Users },
  { value: '15+',     label: 'Categories',       icon: Layers },
];

const TESTIMONIALS = [
  { name: 'Priya Sharma',    role: 'CS Student',         text: 'SmartLib made it so easy to find textbooks. The e-book download feature is a lifesaver before exams!', avatar: 'PS' },
  { name: 'Dr. James Chen',  role: 'Library Director',   text: 'We cut administrative overhead by 60%. The analytics dashboard gives us insights we never had before.', avatar: 'JC' },
  { name: 'Amira Hassan',    role: 'Research Scholar',    text: 'I suggested three specialized books through SmartLib and received them within two weeks. Incredible service!', avatar: 'AH' },
];

/* ─── Animation helpers ─────────────────────────────────────────────────── */

const fadeUp  = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };
const stagger = { show: { transition: { staggerChildren: 0.06 } } };

/* ─── Component ─────────────────────────────────────────────────────────── */

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'staff') return '/staff/dashboard';
    return '/student/dashboard';
  };

  const handleNavClick = (href) => {
    setMobileMenuOpen(false);
    if (href.startsWith('/')) navigate(href);
    else {
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">

      {/* ═══════════ HEADER ═══════════ */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-2xl border-b border-gray-200 shadow-sm'
          : 'bg-transparent border-b border-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-[72px]">
            <Link to="/" className="flex items-center gap-2.5">
              <SmartLibLogo size={34} />
              <div className="flex flex-col">
                <span className="text-[17px] font-bold text-gray-900 tracking-tight leading-none">SmartLib</span>
                <span className="text-[9px] text-gray-400 uppercase tracking-[0.2em] mt-0.5 font-medium">Library System</span>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-0.5">
              {NAV_LINKS.map(({ label, href }) => (
                <button key={label} onClick={() => handleNavClick(href)}
                  className="px-4 py-2 text-[13px] font-medium text-gray-500 hover:text-gray-900 transition-colors rounded-lg hover:bg-gray-100"
                >{label}</button>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-3">
              {user ? (
                <Link to={getDashboardLink()} className="btn-primary text-[13px] h-9 px-5">
                  Dashboard <ArrowRight size={14} />
                </Link>
              ) : (
                <>
                  <Link to="/login" className="text-[13px] font-medium text-gray-500 hover:text-gray-900 px-4 py-2 transition-colors">Sign In</Link>
                  <Link to="/register" className="btn-primary text-[13px] h-9 px-5 rounded-xl">
                    Get Started <ArrowRight size={13} />
                  </Link>
                </>
              )}
            </div>

            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 -mr-2 text-gray-500 hover:text-gray-900 transition-colors">
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white/95 backdrop-blur-2xl border-t border-gray-100 overflow-hidden shadow-lg"
            >
              <div className="px-4 py-4 space-y-1">
                {NAV_LINKS.map(({ label, href }) => (
                  <button key={label} onClick={() => handleNavClick(href)}
                    className="block w-full text-left px-4 py-2.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                  >{label}</button>
                ))}
                <div className="pt-3 border-t border-gray-100 flex gap-2 mt-2">
                  {user ? (
                    <Link to={getDashboardLink()} className="btn-primary text-sm flex-1 justify-center">Dashboard</Link>
                  ) : (
                    <>
                      <Link to="/login" className="btn-secondary text-sm flex-1 justify-center">Sign In</Link>
                      <Link to="/register" className="btn-primary text-sm flex-1 justify-center">Register</Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ═══════════ HERO ═══════════ */}
      <section id="home" className="relative pt-28 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
        {/* Background layers */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-blue-100/40 rounded-full blur-[140px]" />
          <div className="absolute top-40 right-[10%] w-[400px] h-[400px] bg-cyan-100/30 rounded-full blur-[100px]" />
          <div className="absolute top-60 left-[10%] w-[300px] h-[300px] bg-violet-100/20 rounded-full blur-[100px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div initial="hidden" animate="show" variants={stagger}>
              <motion.div variants={fadeUp} className="flex justify-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200">
                  <Sparkles size={13} className="text-blue-600" />
                  <span className="text-blue-700 text-xs font-semibold tracking-wide">Next-Gen Library Management</span>
                </div>
              </motion.div>

              <motion.h1 variants={fadeUp}
                className="text-[2.75rem] sm:text-5xl lg:text-[3.5rem] xl:text-[3.75rem] font-extrabold leading-[1.08] tracking-tight mb-6"
              >
                <span className="text-gray-900">Your Library,</span>
                <br className="hidden sm:block" />
                <span className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
                  Intelligently Managed
                </span>
              </motion.h1>

              <motion.p variants={fadeUp}
                className="text-base sm:text-lg lg:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed mb-10"
              >
                Browse catalogs, download e-books, suggest new titles, and manage 
                every aspect of library operations — all from one modern platform.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                <Link to={user ? getDashboardLink() : '/register'}
                  className="btn-primary btn-lg group w-full sm:w-auto justify-center shadow-md hover:shadow-lg transition-shadow"
                >
                  {user ? 'Go to Dashboard' : 'Get Started — It\'s Free'}
                  <ArrowRight size={17} className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link to="/books" className="btn-outline btn-lg w-full sm:w-auto justify-center">
                  <BookOpen size={17} /> Browse Catalog
                </Link>
              </motion.div>
            </motion.div>

            {/* Stats */}
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}
              className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
            >
              {STATS.map(({ value, label, icon: Icon }) => (
                <div key={label} className="relative p-5 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 group">
                  <Icon size={17} className="text-gray-400 mb-2 mx-auto group-hover:text-blue-500 transition-colors" />
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">{value}</div>
                  <div className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider font-medium">{label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ FEATURES ═══════════ */}
      <section id="features" className="py-24 lg:py-32 relative bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16 lg:mb-20"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 mb-5">
              <Zap size={12} className="text-blue-600" />
              <span className="text-blue-700 text-xs font-semibold tracking-wide">Platform Features</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-gray-900 mb-4 tracking-tight">
              Everything Your Library Needs
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto leading-relaxed">
              Built for real institutions with real users — not just a prototype.
            </p>
          </motion.div>

          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} variants={stagger}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5"
          >
            {FEATURES.map(({ icon: Icon, title, desc, color }) => {
              const c = FEATURE_COLORS[color];
              return (
                <motion.div key={title} variants={fadeUp}
                  className="group relative p-6 rounded-2xl bg-white border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all duration-300"
                >
                  <div className={`w-10 h-10 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}>
                    <Icon size={19} className={c.text} />
                  </div>
                  <h3 className="text-[15px] font-semibold text-gray-900 mb-2 tracking-tight">{title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <section id="how-it-works" className="py-24 lg:py-32 relative bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16 lg:mb-20"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-50 border border-violet-200 mb-5">
              <Play size={12} className="text-violet-600 fill-violet-600" />
              <span className="text-violet-700 text-xs font-semibold tracking-wide">How It Works</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-gray-900 mb-4 tracking-tight">
              Up &amp; Running in Minutes
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto leading-relaxed">
              Four simple steps from first login to borrowing your first book.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {STEPS.map(({ step, title, desc, icon: Icon }, i) => (
              <motion.div key={step}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="relative"
              >
                {/* Connector */}
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-5 left-[calc(100%+4px)] w-[calc(100%-40px)] h-px">
                    <div className="w-full h-px bg-gradient-to-r from-gray-300 via-gray-200 to-transparent" />
                  </div>
                )}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center flex-shrink-0">
                    <Icon size={18} className="text-blue-600" />
                  </div>
                  <span className="text-3xl font-extrabold text-gray-200 select-none">{step}</span>
                </div>
                <h3 className="text-[15px] font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ TESTIMONIALS ═══════════ */}
      <section className="py-24 lg:py-32 relative bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 mb-5">
              <Quote size={12} className="text-amber-600" />
              <span className="text-amber-700 text-xs font-semibold tracking-wide">Testimonials</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4 tracking-tight">
              Loved by Students &amp; Administrators
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map(({ name, role, text, avatar }, i) => (
              <motion.div key={name}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-white border border-gray-100 hover:shadow-md transition-all duration-300"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} size={13} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-[13px] text-gray-600 leading-relaxed mb-5">"{text}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-[11px] font-bold">
                    {avatar}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{name}</div>
                    <div className="text-[11px] text-gray-400">{role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ ABOUT ═══════════ */}
      <section id="about" className="py-24 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 mb-5">
                <GraduationCap size={12} className="text-emerald-600" />
                <span className="text-emerald-700 text-xs font-semibold tracking-wide">About SmartLib</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-5 tracking-tight leading-tight">
                Built for Real Libraries,<br />Not Just Demos
              </h2>
              <p className="text-gray-500 mb-8 leading-relaxed">
                SmartLib handles real-world library operations at scale — from managing 
                thousands of titles to tracking issues, returns, fines, and member activities.
              </p>
              <ul className="space-y-3.5">
                {[
                  'Real-time book availability with return-date estimates',
                  'Instant PDF e-book downloads for digital access',
                  'Community book suggestion system with notifications',
                  'Comprehensive admin panel with visual analytics',
                  'Automated fine calculation and collection tracking',
                  'Role-based member management and access control',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-gray-600">
                    <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { icon: Library,   label: 'Full Catalog',   value: 'Physical & Digital', color: 'bg-blue-50 border-blue-100' },
                { icon: Users,     label: 'Multi-Role',     value: '3 User Types',       color: 'bg-violet-50 border-violet-100' },
                { icon: Bell,      label: 'Notifications',  value: 'Real-time Alerts',   color: 'bg-cyan-50 border-cyan-100' },
                { icon: BarChart3, label: 'Analytics',       value: 'Visual Dashboards',  color: 'bg-emerald-50 border-emerald-100' },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className={`p-6 rounded-2xl ${color} border text-center hover:shadow-md transition-all duration-300`}>
                  <div className="w-11 h-11 mx-auto rounded-xl bg-white border border-gray-200/50 flex items-center justify-center mb-3 shadow-sm">
                    <Icon size={20} className="text-gray-600" />
                  </div>
                  <div className="text-sm font-semibold text-gray-900">{label}</div>
                  <div className="text-[11px] text-gray-500 mt-1">{value}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ CTA ═══════════ */}
      <section className="py-24 lg:py-32 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700" />

            <div className="relative px-8 py-16 sm:px-12 sm:py-20 lg:py-24 text-center">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-5 tracking-tight">
                Ready to Get Started?
              </h2>
              <p className="text-blue-100 max-w-lg mx-auto mb-10 leading-relaxed">
                Join SmartLib today and experience library management the way it should be.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to={user ? getDashboardLink() : '/register'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-base bg-white text-blue-700 hover:bg-blue-50 shadow-md hover:shadow-lg transition-all group"
                >
                  {user ? 'Go to Dashboard' : 'Create Free Account'}
                  <ArrowRight size={17} className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link to="/books" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-base text-white border border-white/30 hover:bg-white/10 transition-all">
                  <Search size={17} /> Browse Books
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2.5 mb-4">
                <SmartLibLogo size={30} />
                <div>
                  <div className="text-[15px] font-bold text-gray-900 tracking-tight leading-none">SmartLib</div>
                  <div className="text-[9px] text-gray-400 uppercase tracking-[0.2em] mt-0.5 font-medium">Library System</div>
                </div>
              </div>
              <p className="text-[13px] text-gray-500 leading-relaxed mb-5 max-w-xs">
                A modern library management platform built for educational institutions of every size.
              </p>
              <div className="flex items-center gap-2">
                {[Globe, Mail].map((Icon, i) => (
                  <a key={i} href="#"
                    className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all"
                  ><Icon size={14} /></a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2">
              <h4 className="text-[11px] font-semibold text-gray-400 mb-4 uppercase tracking-wider">Quick Links</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'Browse Books', to: '/books' },
                  { label: 'Sign In',      to: '/login' },
                  { label: 'Register',     to: '/register' },
                  { label: 'Features',     href: '#features' },
                ].map(({ label, to, href }) => (
                  <li key={label}>
                    {to
                      ? <Link to={to} className="text-[13px] text-gray-500 hover:text-gray-900 transition-colors">{label}</Link>
                      : <button onClick={() => handleNavClick(href)} className="text-[13px] text-gray-500 hover:text-gray-900 transition-colors">{label}</button>
                    }
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h4 className="text-[11px] font-semibold text-gray-400 mb-4 uppercase tracking-wider">For Users</h4>
              <ul className="space-y-2.5">
                {['Search & Borrow Books', 'Download E-Books', 'Suggest New Books', 'Track Reservations', 'View Fine History'].map((item) => (
                  <li key={item} className="text-[13px] text-gray-500">{item}</li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h4 className="text-[11px] font-semibold text-gray-400 mb-4 uppercase tracking-wider">Contact</h4>
              <ul className="space-y-3">
                {[
                  { icon: Mail,   text: 'library@smartlib.edu' },
                  { icon: Phone,  text: '+1-555-0100' },
                  { icon: MapPin, text: 'University Campus, Building A' },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-2.5 text-[13px] text-gray-500">
                    <Icon size={13} className="mt-0.5 flex-shrink-0 text-gray-400" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[11px] text-gray-400">&copy; {new Date().getFullYear()} SmartLib. All rights reserved.</p>
            <p className="text-[11px] text-gray-400 flex items-center gap-1">
              Crafted with <Heart size={10} className="text-rose-400 fill-rose-400" /> for better libraries
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
