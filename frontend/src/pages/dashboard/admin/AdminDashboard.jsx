import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Users, BookMarked, AlertCircle, DollarSign, TrendingUp, BookX, BarChart3 } from 'lucide-react';
import { adminAPI } from '../../../lib/api';
import StatCard from '../../../components/ui/StatCard';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { format } from 'date-fns';

const PIE_COLORS = ['#3b82f6','#06b6d4','#8b5cf6','#10b981','#f59e0b','#ec4899','#f97316','#84cc16'];

export default function AdminDashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.dashboard().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (!data) return <div className="text-gray-500 text-center py-20">Failed to load dashboard</div>;

  const { stats, topBooks, monthlyActivity, categoryDistribution, recentActivity } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="text-sm text-gray-500">Overview of SmartLib system activity</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BookOpen}    label="Total Books"      value={stats.total_books}    sub={`${stats.available_copies} copies available`} color="blue" />
        <StatCard icon={BookMarked}  label="Books Issued"     value={stats.books_issued}   sub="currently out" color="cyan" />
        <StatCard icon={AlertCircle} label="Overdue"          value={stats.overdue_books}  sub="need attention" color="red" />
        <StatCard icon={DollarSign}  label="Pending Fines"    value={`$${parseFloat(stats.pending_fines || 0).toFixed(2)}`} sub="to collect" color="yellow" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users}       label="Total Students"    value={stats.total_students}    color="purple" />
        <StatCard icon={Users}       label="Staff Members"     value={stats.total_staff}       color="blue" />
        <StatCard icon={BookX}       label="Reservations"      value={stats.pending_reservations} sub="pending" color="cyan" />
        <StatCard icon={TrendingUp}  label="Total Copies"      value={stats.total_copies}      sub="in collection" color="green" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly activity */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Monthly Book Issues</h3>
          {monthlyActivity.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyActivity}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #d1d5db', borderRadius: '0.75rem', color: '#1f2937' }} />
                <Area type="monotone" dataKey="issues_count" stroke="#3b82f6" fill="url(#areaGrad)" strokeWidth={2} name="Issues" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No activity data yet</div>
          )}
        </div>

        {/* Category distribution */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Books by Category</h3>
          {categoryDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryDistribution} dataKey="book_count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name.split(' ')[0]} ${(percent*100).toFixed(0)}%`}
                  labelLine={false}
                  style={{ fontSize: 11, fill: '#94a3b8' }}>
                  {categoryDistribution.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #d1d5db', borderRadius: '0.75rem', color: '#1f2937' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No category data yet</div>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top books */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><TrendingUp size={16} className="text-cyan-400" />Most Borrowed Books</h3>
          {topBooks.length > 0 ? (
            <div className="space-y-3">
              {topBooks.map((book, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">{i+1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{book.title}</div>
                    <div className="text-xs text-gray-400">{book.author}</div>
                  </div>
                  <div className="text-sm font-bold text-blue-400">{book.times_borrowed}×</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-6">No borrows yet</p>
          )}
        </div>

        {/* Recent activity */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><BarChart3 size={16} className="text-blue-400" />Recent Activity</h3>
          {recentActivity.length > 0 ? (
            <div className="space-y-2">
              {recentActivity.map((log, i) => (
                <div key={i} className="flex items-start gap-3 py-2 border-b border-gray-200 last:border-0">
                  <div className="w-2 h-2 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-700 truncate">{log.description}</div>
                    <div className="text-xs text-gray-500">{log.user_name} · {new Date(log.created_at).toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-6">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
}
