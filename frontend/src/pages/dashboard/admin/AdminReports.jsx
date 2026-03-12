import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, UserCheck, BookOpen, DollarSign, RefreshCw } from 'lucide-react';
import { adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';

export default function AdminReports() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 30); return d.toISOString().split('T')[0];
  });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split('T')[0]);

  const load = async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getReports({ from: dateFrom, to: dateTo });
      setData(r.data);
    } catch { toast.error('Failed to load reports'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const tooltipStyle = { background: '#1e293b', border: '1px solid #334155', borderRadius: '0.75rem', color: '#f1f5f9' };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">Reports & Analytics</h1></div>
        <div className="flex items-center gap-3">
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="input w-40" />
          <span className="text-slate-500 text-sm">to</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="input w-40" />
          <button onClick={load} className="btn-primary"><RefreshCw size={15} /> Generate</button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : !data ? null : (
        <div className="space-y-6">
          {/* Summary cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card p-4">
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Total Overdue</div>
              <div className="text-2xl font-bold text-rose-400">{data.overdueStats.total_overdue}</div>
              <div className="text-xs text-slate-500 mt-1">books currently overdue</div>
            </div>
            <div className="card p-4">
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Pending Fines</div>
              <div className="text-2xl font-bold text-amber-400">${parseFloat(data.overdueStats.total_fines_pending || 0).toFixed(2)}</div>
              <div className="text-xs text-slate-500 mt-1">uncollected fines</div>
            </div>
            <div className="card p-4">
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Issues in Period</div>
              <div className="text-2xl font-bold text-blue-400">{data.issuesByDay.reduce((s, d) => s + parseInt(d.count), 0)}</div>
              <div className="text-xs text-slate-500 mt-1">total issues</div>
            </div>
            <div className="card p-4">
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Fine Collected</div>
              <div className="text-2xl font-bold text-emerald-400">${data.fineCollection.reduce((s, r) => s + parseFloat(r.amount || 0), 0).toFixed(2)}</div>
              <div className="text-xs text-slate-500 mt-1">in period</div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><BarChart3 size={16} className="text-blue-400" />Daily Issues</h3>
              {data.issuesByDay.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={data.issuesByDay.slice(-14)}>
                    <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="count" stroke="#3b82f6" fill="url(#ag)" strokeWidth={2} name="Issues" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : <p className="text-slate-500 text-sm text-center py-12">No data in range</p>}
            </div>

            <div className="card p-6">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><DollarSign size={16} className="text-amber-400" />Fine Collection</h3>
              {data.fineCollection.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data.fineCollection.slice(-14)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip contentStyle={tooltipStyle} formatter={v => [`$${parseFloat(v).toFixed(2)}`, 'Fine']} />
                    <Bar dataKey="amount" fill="#f59e0b" radius={[4,4,0,0]} name="Fine Collected" />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-slate-500 text-sm text-center py-12">No fine collection data</p>}
            </div>
          </div>

          {/* Top borrowers & books */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><UserCheck size={16} className="text-cyan-400" />Top Borrowers</h3>
              {data.topBorrowers.length > 0 ? (
                <div className="space-y-2">
                  {data.topBorrowers.map((b, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-400">{i+1}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white truncate">{b.name}</div>
                        <div className="text-xs text-slate-500">{b.student_id || b.role}</div>
                      </div>
                      <span className="text-sm font-bold text-cyan-400">{b.borrow_count}×</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-slate-500 text-sm text-center py-6">No data</p>}
            </div>

            <div className="card p-6">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><TrendingUp size={16} className="text-purple-400" />Most Borrowed Books</h3>
              {data.topBooks.length > 0 ? (
                <div className="space-y-2">
                  {data.topBooks.map((b, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-400">{i+1}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white truncate">{b.title}</div>
                        <div className="text-xs text-slate-500 truncate">{b.author}</div>
                      </div>
                      <span className="text-sm font-bold text-purple-400">{b.borrow_count}×</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-slate-500 text-sm text-center py-6">No data</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
