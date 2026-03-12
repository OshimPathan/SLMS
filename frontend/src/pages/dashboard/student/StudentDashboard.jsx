import { useState, useEffect } from 'react';
import { BookOpen, Clock, AlertCircle, DollarSign, Bookmark, Bell } from 'lucide-react';
import { studentAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import StatCard from '../../../components/ui/StatCard';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function StudentDashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    studentAPI.dashboard().then(r => setData(r.data)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (!data) return null;

  const { stats, activeIssues, reservations, notifications } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">My Dashboard</h1>
        <p className="text-sm text-slate-400">Your library activity overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BookOpen}    label="Currently Borrowed" value={stats.currently_borrowed} color="blue" onClick={() => navigate('/student/history')} />
        <StatCard icon={Clock}       label="Total Borrowed"     value={stats.total_borrowed}     color="cyan" onClick={() => navigate('/student/history')} />
        <StatCard icon={DollarSign}  label="Pending Fines"      value={`$${stats.pending_fines.toFixed(2)}`} color={stats.pending_fines > 0 ? 'red' : 'green'} onClick={() => navigate('/student/fines')} />
        <StatCard icon={Bookmark}    label="Reservations"       value={stats.active_reservations} color="purple" onClick={() => navigate('/student/reservations')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active borrows */}
        <div className="card p-6">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><BookOpen size={16} className="text-blue-400" />Currently Borrowed</h3>
          {activeIssues.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No books currently borrowed</p>
          ) : (
            <div className="space-y-3">
              {activeIssues.map(issue => (
                <motion.div key={issue.id} whileHover={{ x: 2 }}
                  className={`p-4 rounded-xl border ${issue.is_overdue ? 'bg-rose-500/5 border-rose-500/30' : 'bg-slate-800/40 border-slate-700/40'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-white truncate">{issue.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{issue.author}</div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="font-mono text-[10px] text-blue-400">{issue.book_code}</span>
                        {issue.shelf_location && <span className="text-[10px] text-slate-500">📍 {issue.shelf_location}</span>}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      {issue.is_overdue ? (
                        <span className="badge badge-red">Overdue {issue.days_overdue}d</span>
                      ) : (
                        <span className="badge badge-blue">Active</span>
                      )}
                      <div className="text-xs mt-1.5">
                        <span className="text-slate-500">Due: </span>
                        <span className={issue.is_overdue ? 'text-rose-400 font-medium' : 'text-slate-300'}>{new Date(issue.due_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="card p-6">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Bell size={16} className="text-purple-400" />Recent Notifications
            {notifications.filter(n => !n.is_read).length > 0 && (
              <span className="ml-auto badge badge-red text-[10px]">{notifications.filter(n => !n.is_read).length} new</span>
            )}
          </h3>
          {notifications.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No notifications</p>
          ) : (
            <div className="space-y-2">
              {notifications.map(n => (
                <div key={n.id} className={`p-3 rounded-xl border ${!n.is_read ? 'bg-blue-500/5 border-blue-500/20' : 'bg-slate-800/30 border-slate-700/30'}`}>
                  <div className="flex items-start gap-2">
                    {!n.is_read && <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white">{n.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</div>
                      <div className="text-[10px] text-slate-600 mt-1">{new Date(n.created_at).toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={() => navigate('/student/notifications')} className="btn-ghost btn-sm w-full justify-center text-slate-500">
                View all notifications
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Pending fines alert */}
      {stats.pending_fines > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="card p-5 bg-rose-500/5 border-rose-500/30 flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-rose-500/20"><AlertCircle size={20} className="text-rose-400" /></div>
          <div>
            <div className="font-semibold text-rose-300">Outstanding Fine: ${stats.pending_fines.toFixed(2)}</div>
            <p className="text-sm text-slate-400 mt-0.5">You have pending library fines. Please visit the library desk to clear your dues.</p>
          </div>
          <button onClick={() => navigate('/student/fines')} className="ml-auto btn-danger btn-sm flex-shrink-0">View Fines</button>
        </motion.div>
      )}
    </div>
  );
}
