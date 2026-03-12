import { useState } from 'react';
import { motion } from 'framer-motion';
import { Navigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, BookOpen, Zap, Shield, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import SmartLibLogo from '../components/ui/SmartLibLogo';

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
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/8 rounded-full blur-3xl" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.02]"
          style={{ backgroundImage: 'linear-gradient(#4f81ff 1px, transparent 1px), linear-gradient(90deg, #4f81ff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring' }}
            className="inline-flex items-center justify-center mb-4"
          >
            <SmartLibLogo size={56} />
          </motion.div>
          <h1 className="text-3xl font-bold text-white">SmartLib</h1>
          <p className="text-slate-400 text-sm mt-1">Smart Library Management System</p>
        </div>

        {/* Card */}
        <div className="card p-8">
          <h2 className="text-xl font-bold text-white mb-6">Sign in to continue</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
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
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input pl-10 pr-10"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 justify-center text-base">
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </div>
              ) : 'Sign In'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 pt-5 border-t border-slate-700/50">
            <p className="text-xs text-slate-500 text-center mb-3 font-medium uppercase tracking-wider">Quick Demo Access</p>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => fillDemo('admin')} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-slate-800/60 hover:bg-cyan-500/10 hover:border-cyan-500/30 border border-slate-700/50 transition-all group">
                <Shield size={18} className="text-cyan-400" />
                <span className="text-xs font-medium text-slate-400 group-hover:text-cyan-400">Admin</span>
              </button>
              <button onClick={() => fillDemo('staff')} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-slate-800/60 hover:bg-blue-500/10 hover:border-blue-500/30 border border-slate-700/50 transition-all group">
                <BookOpen size={18} className="text-blue-400" />
                <span className="text-xs font-medium text-slate-400 group-hover:text-blue-400">Staff</span>
              </button>
              <button onClick={() => fillDemo('student')} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-slate-800/60 hover:bg-purple-500/10 hover:border-purple-500/30 border border-slate-700/50 transition-all group">
                <Users size={18} className="text-purple-400" />
                <span className="text-xs font-medium text-slate-400 group-hover:text-purple-400">Student</span>
              </button>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          {[
            { icon: Zap,      label: 'Smart Alerts' },
            { icon: Shield,   label: 'Secure Auth' },
            { icon: BookOpen, label: 'Full Catalog' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-1.5">
              <div className="w-8 h-8 rounded-lg bg-slate-800/60 flex items-center justify-center">
                <Icon size={15} className="text-slate-500" />
              </div>
              <span className="text-xs text-slate-600">{label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
