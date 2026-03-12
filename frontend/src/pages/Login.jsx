import { useState } from 'react';
import { motion } from 'framer-motion';
import { Navigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Shield, BookOpen, Users, Zap, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import SmartLibLogo from '../components/ui/SmartLibLogo';

const FEATURES = [
  { icon: BookOpen,      label: 'Full Book Catalog',    desc: 'Browse and manage thousands of titles' },
  { icon: Zap,          label: 'Smart Notifications',   desc: 'Due dates, fines, and availability alerts' },
  { icon: CheckCircle2, label: 'Instant Reservations',  desc: 'Reserve books from anywhere, anytime' },
  { icon: Shield,       label: 'Role-Based Access',     desc: 'Tailored dashboards for every user type' },
];

export default function Login() {
  const { user, login } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);

  if (user) {
    const path = user.role === 'admin' ? '/admin/dashboard' : user.role === 'staff' ? '/staff/dashboard' : '/student/dashboard';
    return <Navigate to={path} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please enter email and password'); return; }
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  const fillDemo = (role) => {
    if (role === 'admin')   { setEmail('admin@smartlib.edu');  setPassword('admin123'); }
    if (role === 'staff')   { setEmail('sarah@smartlib.edu');  setPassword('staff123'); }
    if (role === 'student') { setEmail('alice@student.edu');   setPassword('student123'); }
  };

  return (
    <div className="min-h-screen flex overflow-hidden bg-gray-50">

      {/* ── Left Panel ───────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="hidden lg:flex lg:w-[52%] relative flex-col justify-between p-12 overflow-hidden"
      >
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700" />

        {/* Animated orbs */}
        <div className="absolute top-1/4 left-1/3 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />
        <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-cyan-400/15 rounded-full blur-3xl animate-pulse-slow pointer-events-none" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-2/3 left-1/4 w-48 h-48 bg-indigo-400/15 rounded-full blur-3xl pointer-events-none" />

        {/* Dot grid pattern */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

        {/* Top border line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

        {/* Content */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <SmartLibLogo size={44} />
            <div>
              <div className="text-xl font-bold text-white tracking-tight">SmartLib</div>
              <div className="text-[11px] text-blue-200 uppercase tracking-widest">Library System</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex-1 flex flex-col justify-center py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
              Your library,<br />
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                intelligently managed.
              </span>
            </h1>
            <p className="text-blue-100 text-base leading-relaxed max-w-sm">
              A modern platform for students, staff, and administrators to streamline every aspect of library operations.
            </p>
          </motion.div>

          <div className="mt-10 space-y-4">
            {FEATURES.map(({ icon: Icon, label, desc }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-start gap-4"
              >
                <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center mt-0.5">
                  <Icon size={17} className="text-white" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{label}</div>
                  <div className="text-xs text-blue-200 mt-0.5">{desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="relative z-10 grid grid-cols-3 gap-4"
        >
          {[
            { value: '10,000+', label: 'Books' },
            { value: '3 Roles',  label: 'Access Levels' },
            { value: '24/7',     label: 'Availability' },
          ].map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-lg font-bold text-white">{value}</div>
              <div className="text-xs text-blue-200">{label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* ── Right Panel ────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative bg-white"
      >
        {/* Mobile logo */}
        <div className="lg:hidden text-center mb-8">
          <SmartLibLogo size={48} className="mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-gray-900">SmartLib</h1>
          <p className="text-gray-500 text-sm mt-1">Smart Library Management System</p>
        </div>

        {/* Right panel subtle bg */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-blue-50 rounded-full blur-3xl" />
        </div>

        <div className="w-full max-w-[420px] relative z-10">
          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Sign in to your account</h2>
            <p className="text-gray-500 text-sm mt-2">
              Enter your credentials to access your dashboard.{' '}
              <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium transition-colors">Create an account</Link>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@smartlib.edu"
                  className="input pl-10"
                  autoComplete="email"
                />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input pl-10 pr-10"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 justify-center text-base mt-2 group"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </div>
              ) : (
                <span className="flex items-center gap-2">
                  Sign In
                  <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </span>
              )}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3 text-center">Quick Demo Access</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { role: 'admin',   icon: Shield,   color: 'hover:bg-cyan-50 hover:border-cyan-200',   iconColor: 'text-cyan-600',   label: 'Admin' },
                { role: 'staff',   icon: BookOpen, color: 'hover:bg-blue-50 hover:border-blue-200',    iconColor: 'text-blue-600',   label: 'Staff' },
                { role: 'student', icon: Users,    color: 'hover:bg-purple-50 hover:border-purple-200', iconColor: 'text-purple-600', label: 'Student' },
              ].map(({ role, icon: Icon, color, iconColor, label }) => (
                <button
                  key={role}
                  onClick={() => fillDemo(role)}
                  className={`group flex flex-col items-center gap-2 p-3.5 rounded-xl bg-gray-50 border border-gray-200 ${color} transition-all duration-200`}
                >
                  <Icon size={18} className={iconColor} />
                  <span className="text-xs font-medium text-gray-500 group-hover:text-gray-900 transition-colors">{label}</span>
                </button>
              ))}
            </div>
            <p className="text-center text-[11px] text-gray-400 mt-3">Click a role to fill in credentials</p>
          </div>

          <div className="mt-6 text-center">
            <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 transition-colors inline-flex items-center gap-1.5">
              <ArrowRight size={14} className="rotate-180" /> Back to Home
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
