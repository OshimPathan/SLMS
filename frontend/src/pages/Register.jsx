import { useState } from 'react';
import { motion } from 'framer-motion';
import { Navigate, Link } from 'react-router-dom';
import {
  Eye, EyeOff, Mail, Lock, User, Phone, Building, ArrowRight, ArrowLeft,
  BookOpen, CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import SmartLibLogo from '../components/ui/SmartLibLogo';

export default function Register() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    phone: '', department: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]  = useState(false);

  if (user) {
    const path = user.role === 'admin' ? '/admin/dashboard' : user.role === 'staff' ? '/staff/dashboard' : '/student/dashboard';
    return <Navigate to={path} replace />;
  }

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error('Name, email and password are required');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const { authAPI } = await import('../lib/api');
      await authAPI.register({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
        department: form.department || undefined,
        role: 'student',
      });
      // Auto-login after registration
      await login(form.email, form.password);
      toast.success('Account created successfully! Welcome to SmartLib!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden bg-gray-50">
      {/* Left panel */}
      <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-[48%] relative flex-col justify-center p-12 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700" />
        <div className="absolute top-1/4 left-1/3 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />
        <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-cyan-400/15 rounded-full blur-3xl animate-pulse-slow pointer-events-none" style={{ animationDelay: '1.5s' }} />
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

        <div className="relative z-10 max-w-md">
          <Link to="/" className="flex items-center gap-3 mb-8">
            <SmartLibLogo size={40} />
            <div>
              <div className="text-xl font-bold text-white">SmartLib</div>
              <div className="text-[10px] text-blue-200 uppercase tracking-widest">Library System</div>
            </div>
          </Link>

          <h1 className="text-3xl font-extrabold text-white leading-tight mb-4">
            Join the SmartLib{' '}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Community
            </span>
          </h1>
          <p className="text-blue-100 mb-8 leading-relaxed">
            Create your account to start browsing, borrowing, and downloading books.
            Suggest titles you need and get notified when they're available.
          </p>

          <div className="space-y-4">
            {[
              { icon: BookOpen,      text: 'Access thousands of physical and digital books' },
              { icon: CheckCircle2,  text: 'Download PDF e-books for offline reading' },
              { icon: CheckCircle2,  text: 'Suggest and vote for books you need' },
              { icon: CheckCircle2,  text: 'Track your borrowing history and fines' },
            ].map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0">
                  <Icon size={15} className="text-white" />
                </div>
                <span className="text-sm text-blue-100">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Right panel - form */}
      <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}
        className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative bg-white"
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-blue-50 rounded-full blur-3xl" />
        </div>

        <div className="w-full max-w-[440px] relative z-10">
          <div className="lg:hidden text-center mb-6">
            <Link to="/" className="inline-flex items-center gap-2">
              <SmartLibLogo size={36} />
              <span className="text-xl font-bold text-gray-900">SmartLib</span>
            </Link>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Create Account</h2>
            <p className="text-gray-500 text-sm mt-1">
              Fill in your details to get started.{' '}
              <Link to="/login" className="text-blue-600 hover:text-blue-700">Already have an account?</Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="label">Full Name *</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" name="name" value={form.name} onChange={handleChange}
                  placeholder="John Doe" className="input pl-10" required />
              </div>
            </div>

            <div>
              <label className="label">Email Address *</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" name="email" value={form.email} onChange={handleChange}
                  placeholder="you@example.com" className="input pl-10" required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Password *</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange}
                    placeholder="Min 6 chars" className="input pl-10 pr-9" required />
                  <button type="button" onClick={() => setShowPass(v => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Confirm Password *</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type={showPass ? 'text' : 'password'} name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
                    placeholder="Re-enter" className="input pl-10" required />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Phone (optional)</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="tel" name="phone" value={form.phone} onChange={handleChange}
                    placeholder="+1-555..." className="input pl-10" />
                </div>
              </div>
              <div>
                <label className="label">Department (optional)</label>
                <div className="relative">
                  <Building size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" name="department" value={form.department} onChange={handleChange}
                    placeholder="e.g. CS" className="input pl-10" />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 justify-center text-base mt-3 group">
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </div>
              ) : (
                <span className="flex items-center gap-2">
                  Create Account
                  <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </span>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 transition-colors inline-flex items-center gap-1">
              <ArrowLeft size={14} /> Back to Home
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
