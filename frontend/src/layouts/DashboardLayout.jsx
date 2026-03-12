import { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, BookOpen, Library, Users, BookMarked, DollarSign,
  BarChart3, Bell, Settings, LogOut, Menu, X, ChevronRight,
  ArrowLeftRight, BookCheck, List, Tag, ScrollText, UserCircle,
  BookCopy, AlertCircle, History, Bookmark, Activity, MessageSquarePlus,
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
  { to: '/admin/suggestions',    icon: MessageSquarePlus, label: 'Suggestions' },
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
  { to: '/student/suggestions',   icon: MessageSquarePlus, label: 'Suggestions' },
];

// Role-specific accent palette
const ROLE_ACCENT = {
  admin:   { active: 'bg-cyan-50 text-cyan-700 border-cyan-200',     icon: 'text-cyan-600',   bar: 'bg-cyan-500',   avatar: 'from-cyan-500 to-blue-600',   badge: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  staff:   { active: 'bg-blue-50 text-blue-700 border-blue-200',     icon: 'text-blue-600',   bar: 'bg-blue-500',   avatar: 'from-blue-500 to-cyan-500',   badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  student: { active: 'bg-purple-50 text-purple-700 border-purple-200', icon: 'text-purple-600', bar: 'bg-purple-500', avatar: 'from-purple-500 to-violet-600', badge: 'bg-purple-50 text-purple-700 border-purple-200' },
};

export default function DashboardLayout({ role }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();

  const navItems = role === 'admin' ? ADMIN_NAV : role === 'staff' ? STAFF_NAV : STUDENT_NAV;
  const accent   = ROLE_ACCENT[role] || ROLE_ACCENT.staff;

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

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-30 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ──────────────────────────────────────────── */}
      <motion.aside
        animate={{ width: sidebarOpen ? 260 : 72 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className={`fixed lg:relative z-40 h-full flex flex-col overflow-hidden
          bg-white border-r border-gray-200
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          transition-transform lg:transition-none`}
        style={{ minWidth: sidebarOpen ? 260 : 72 }}
      >
        {/* Subtle sidebar top accent */}
        <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent ${role === 'admin' ? 'via-cyan-500' : role === 'staff' ? 'via-blue-500' : 'via-purple-500'} to-transparent opacity-60`} />

        {/* Logo area */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100 min-h-[64px] flex-shrink-0">
          <div className="flex-shrink-0">
            <SmartLibLogo size={34} />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="min-w-0"
              >
                <div className="font-bold text-gray-900 text-[15px] tracking-tight leading-none">SmartLib</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Library System</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              title={!sidebarOpen ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group relative
                ${isActive
                  ? `${accent.active} border`
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50 border border-transparent'}`
              }
            >
              {({ isActive }) => (
                <>
                  {/* Active left indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavBar"
                      className={`absolute left-0 top-2 bottom-2 w-[3px] ${accent.bar} rounded-full`}
                    />
                  )}
                  <Icon
                    size={17}
                    className={`flex-shrink-0 transition-colors ${isActive ? accent.icon : 'group-hover:text-gray-700'}`}
                  />
                  <AnimatePresence>
                    {sidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.1 }}
                        className="text-sm font-medium whitespace-nowrap flex items-center gap-2 flex-1"
                      >
                        {label}
                        {label === 'Notifications' && unreadCount > 0 && (
                          <span className="ml-auto inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom: user + logout + collapse */}
        <div className="border-t border-gray-100 p-3 space-y-1 flex-shrink-0">
          {/* User profile link */}
          <NavLink
            to={`/${role}/profile`}
            title={!sidebarOpen ? user?.name : undefined}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all group border border-transparent hover:border-gray-200"
          >
            <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${accent.avatar} flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ring-2 ring-gray-100 group-hover:ring-gray-200 transition-all`}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="min-w-0 flex-1"
                >
                  <div className="text-sm font-medium text-gray-900 truncate leading-tight">{user?.name}</div>
                  <div className={`text-[10px] px-1.5 py-0.5 rounded-md mt-0.5 inline-block font-semibold uppercase tracking-wide border ${accent.badge}`}>
                    {user?.role}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </NavLink>

          {/* Logout */}
          <button
            onClick={logout}
            title={!sidebarOpen ? 'Logout' : undefined}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-rose-50 text-gray-400 hover:text-rose-600 transition-all w-full border border-transparent hover:border-rose-200"
          >
            <LogOut size={17} className="flex-shrink-0" />
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm"
                >
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Collapse toggle */}
          <button
            onClick={() => setSidebarOpen(v => !v)}
            title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            className="hidden lg:flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-all w-full"
          >
            <motion.div animate={{ rotate: sidebarOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronRight size={15} />
            </motion.div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-gray-400"
                >
                  Collapse
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.aside>

      {/* ── Main area ────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 border-b border-gray-200 bg-white/80 backdrop-blur-sm flex items-center justify-between px-4 lg:px-6 flex-shrink-0 gap-4">
          {/* Mobile menu button */}
          <button onClick={() => setMobileOpen(true)} className="lg:hidden btn-ghost p-2 -ml-2">
            <Menu size={20} />
          </button>

          {/* Breadcrumb / route title */}
          <div className="hidden lg:flex items-center gap-2 text-sm text-gray-400 min-w-0 flex-1">
            <span className="text-gray-500 capitalize">{role}</span>
            <span className="text-gray-300">/</span>
            <span className="text-gray-700 font-medium capitalize truncate">
              {location.pathname.split('/').filter(Boolean).slice(1).join(' / ') || 'dashboard'}
            </span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3 ml-auto">
            <span className={`badge text-[10px] uppercase font-bold border ${accent.badge}`}>{role}</span>
            <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${accent.avatar} flex items-center justify-center text-white text-xs font-bold ring-2 ring-gray-100`}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-gray-50">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
