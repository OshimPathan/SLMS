import { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, BookOpen, Library, Users, BookMarked, DollarSign,
  BarChart3, Bell, Settings, LogOut, Menu, X, ChevronRight,
  ArrowLeftRight, BookCheck, List, Tag, ScrollText, UserCircle,
  BookCopy, AlertCircle, History, Bookmark, Activity,
} from 'lucide-react';
import SmartLibLogo from '../components/ui/SmartLibLogo';
import NotificationBadge from '../components/ui/NotificationBadge';
import { studentAPI } from '../lib/api';

const ADMIN_NAV = [
  { to: '/admin/dashboard',      icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/books',          icon: BookOpen,        label: 'Books' },
  { to: '/admin/categories',     icon: Tag,             label: 'Categories' },
  { to: '/admin/users',          icon: Users,           label: 'Users' },
  { to: '/admin/issues',         icon: BookMarked,      label: 'All Issues' },
  { to: '/admin/fines',          icon: DollarSign,      label: 'Fines' },
  { to: '/admin/reports',        icon: BarChart3,       label: 'Reports' },
  { to: '/admin/notifications',  icon: Bell,            label: 'Notifications' },
  { to: '/admin/activity-logs',  icon: Activity,        label: 'Activity Logs' },
  { to: '/admin/settings',       icon: Settings,        label: 'Settings' },
];

const STAFF_NAV = [
  { to: '/staff/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/staff/issue',     icon: BookCheck,       label: 'Issue Book' },
  { to: '/staff/return',    icon: ArrowLeftRight,  label: 'Return Book' },
  { to: '/staff/issues',    icon: BookMarked,      label: 'Active Issues' },
  { to: '/staff/fines',     icon: DollarSign,      label: 'Collect Fines' },
  { to: '/staff/books',     icon: BookOpen,        label: 'Browse Books' },
];

const STUDENT_NAV = [
  { to: '/student/dashboard',     icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/student/books',         icon: BookOpen,        label: 'Browse Books' },
  { to: '/student/history',       icon: History,         label: 'My Books' },
  { to: '/student/reservations',  icon: Bookmark,        label: 'Reservations' },
  { to: '/student/fines',         icon: AlertCircle,     label: 'My Fines' },
  { to: '/student/notifications', icon: Bell,            label: 'Notifications' },
];

export default function DashboardLayout({ role }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();

  const navItems = role === 'admin' ? ADMIN_NAV : role === 'staff' ? STAFF_NAV : STUDENT_NAV;
  const roleColor = role === 'admin' ? 'cyan' : role === 'staff' ? 'blue' : 'purple';

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (user?.role === 'student') {
      studentAPI.getNotifications().then(r => {
        setUnreadCount(r.data.unread_count || 0);
      }).catch(() => {});
    }
  }, [user, location.pathname]);

  const roleBadgeClass = {
    admin:   'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30',
    staff:   'bg-blue-500/15 text-blue-400 border border-blue-500/30',
    student: 'bg-purple-500/15 text-purple-400 border border-purple-500/30',
  }[role] || 'badge-gray';

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-30 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarOpen ? 260 : 72 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className={`fixed lg:relative z-40 h-full bg-slate-900 border-r border-slate-800 flex flex-col
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} transition-transform lg:transition-none`}
        style={{ minWidth: sidebarOpen ? 260 : 72 }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 p-4 border-b border-slate-800 min-h-[64px]">
          <SmartLibLogo size={36} />
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                <span className="font-bold text-white text-lg tracking-tight">SmartLib</span>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-medium mt-0.5">Library System</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                ${isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'}`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={`flex-shrink-0 ${isActive ? 'text-blue-400' : ''}`} />
                  <AnimatePresence>
                    {sidebarOpen && (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="text-sm font-medium whitespace-nowrap">
                        {label}
                        {label === 'Notifications' && unreadCount > 0 && (
                          <span className="ml-auto inline-flex items-center justify-center w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold ml-2">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isActive && <motion.div layoutId="activeNav" className="absolute left-0 top-1 bottom-1 w-0.5 bg-blue-400 rounded-full" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom: profile + toggle */}
        <div className="border-t border-slate-800 p-3 space-y-2">
          <NavLink to={`/${role}/profile`}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/60 text-slate-400 hover:text-white transition-all">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-w-0">
                  <div className="text-sm font-medium text-white truncate">{user?.name}</div>
                  <div className={`text-[10px] px-1.5 py-0.5 rounded mt-0.5 inline-block font-semibold uppercase tracking-wide ${roleBadgeClass}`}>
                    {user?.role}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </NavLink>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-all w-full">
            <LogOut size={18} className="flex-shrink-0" />
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm">
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button
            onClick={() => setSidebarOpen(v => !v)}
            className="hidden lg:flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800/60 text-slate-500 hover:text-white transition-all w-full">
            <motion.div animate={{ rotate: sidebarOpen ? 0 : 180 }}>
              <ChevronRight size={16} />
            </motion.div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs">
                  Collapse
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm flex items-center justify-between px-4 lg:px-6 flex-shrink-0">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden btn-ghost p-2">
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <span className={`badge text-[11px] uppercase font-bold ${roleBadgeClass}`}>{role}</span>
            <span className="text-sm text-slate-400 hidden sm:block">{user?.name}</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
