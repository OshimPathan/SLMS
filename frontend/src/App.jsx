import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';
import LoadingSpinner from './components/ui/LoadingSpinner';

// Public pages
import LandingPage from './pages/LandingPage';
import Register from './pages/Register';
import PublicBooks from './pages/PublicBooks';

// Admin pages
import AdminDashboard    from './pages/dashboard/admin/AdminDashboard';
import AdminBooks        from './pages/dashboard/admin/AdminBooks';
import AdminCategories   from './pages/dashboard/admin/AdminCategories';
import AdminUsers        from './pages/dashboard/admin/AdminUsers';
import AdminIssues       from './pages/dashboard/admin/AdminIssues';
import AdminFines        from './pages/dashboard/admin/AdminFines';
import AdminReports      from './pages/dashboard/admin/AdminReports';
import AdminNotifications from './pages/dashboard/admin/AdminNotifications';
import AdminSettings     from './pages/dashboard/admin/AdminSettings';
import AdminActivityLogs from './pages/dashboard/admin/AdminActivityLogs';
import AdminSuggestions  from './pages/dashboard/admin/AdminSuggestions';

// Staff pages
import StaffDashboard    from './pages/dashboard/staff/StaffDashboard';
import StaffIssueBook    from './pages/dashboard/staff/StaffIssueBook';
import StaffReturnBook   from './pages/dashboard/staff/StaffReturnBook';
import StaffActiveIssues from './pages/dashboard/staff/StaffActiveIssues';
import StaffFines        from './pages/dashboard/staff/StaffFines';
import StaffBooks        from './pages/dashboard/staff/StaffBooks';

// Student pages
import StudentDashboard  from './pages/dashboard/student/StudentDashboard';
import StudentBooks      from './pages/dashboard/student/StudentBooks';
import StudentHistory    from './pages/dashboard/student/StudentHistory';
import StudentFines      from './pages/dashboard/student/StudentFines';
import StudentNotifications from './pages/dashboard/student/StudentNotifications';
import StudentReservations  from './pages/dashboard/student/StudentReservations';
import StudentSuggestions   from './pages/dashboard/student/StudentSuggestions';

// Shared
import Profile from './pages/dashboard/shared/Profile';
import NotFound from './pages/NotFound';

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullscreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultRoute(user.role)} replace />;
  }
  return children;
}

function getDefaultRoute(role) {
  if (role === 'admin')   return '/admin/dashboard';
  if (role === 'staff')   return '/staff/dashboard';
  if (role === 'student') return '/student/dashboard';
  return '/login';
}

function AuthRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullscreen />;
  if (user) return <Navigate to={getDefaultRoute(user.role)} replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/books" element={<PublicBooks />} />
      <Route path="/dashboard" element={<AuthRedirect />} />

      {/* ── Admin Routes ── */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <DashboardLayout role="admin" />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"     element={<AdminDashboard />} />
        <Route path="books"         element={<AdminBooks />} />
        <Route path="categories"    element={<AdminCategories />} />
        <Route path="users"         element={<AdminUsers />} />
        <Route path="issues"        element={<AdminIssues />} />
        <Route path="fines"         element={<AdminFines />} />
        <Route path="reports"       element={<AdminReports />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="settings"      element={<AdminSettings />} />
        <Route path="activity-logs" element={<AdminActivityLogs />} />
        <Route path="suggestions"   element={<AdminSuggestions />} />
        <Route path="profile"       element={<Profile />} />
      </Route>

      {/* ── Staff Routes ── */}
      <Route path="/staff" element={
        <ProtectedRoute allowedRoles={['admin', 'staff']}>
          <DashboardLayout role="staff" />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"   element={<StaffDashboard />} />
        <Route path="issue"       element={<StaffIssueBook />} />
        <Route path="return"      element={<StaffReturnBook />} />
        <Route path="issues"      element={<StaffActiveIssues />} />
        <Route path="fines"       element={<StaffFines />} />
        <Route path="books"       element={<StaffBooks />} />
        <Route path="profile"     element={<Profile />} />
      </Route>

      {/* ── Student Routes ── */}
      <Route path="/student" element={
        <ProtectedRoute allowedRoles={['student']}>
          <DashboardLayout role="student" />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"     element={<StudentDashboard />} />
        <Route path="books"         element={<StudentBooks />} />
        <Route path="history"       element={<StudentHistory />} />
        <Route path="fines"         element={<StudentFines />} />
        <Route path="notifications" element={<StudentNotifications />} />
        <Route path="reservations"  element={<StudentReservations />} />
        <Route path="suggestions"   element={<StudentSuggestions />} />
        <Route path="profile"       element={<Profile />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
