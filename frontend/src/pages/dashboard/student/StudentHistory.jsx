import { useState, useEffect } from 'react';
import { BookOpen, Clock } from 'lucide-react';
import { studentAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Pagination from '../../../components/ui/Pagination';

export default function StudentHistory() {
  const [history, setHistory] = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const r = await studentAPI.getHistory({ page: p, limit: 20 });
      setHistory(r.data.history); setTotal(r.data.total); setTotalPages(r.data.totalPages);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(page); }, [page]);

  const statusBadge = { issued: 'badge-blue', returned: 'badge-green', overdue: 'badge-red', lost: 'badge-yellow' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">My Books</h1>
        <p className="text-sm text-slate-400">{total} total borrows</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="space-y-3">
          {history.length === 0 && (
            <div className="card p-12 text-center">
              <BookOpen size={40} className="mx-auto text-slate-700 mb-3" />
              <p className="text-slate-500">You haven't borrowed any books yet</p>
            </div>
          )}
          {history.map(item => (
            <div key={item.id} className="card p-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-700/60 flex items-center justify-center flex-shrink-0">
                  <BookOpen size={22} className="text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-white">{item.title}</div>
                      <div className="text-sm text-slate-400">{item.author}</div>
                    </div>
                    <span className={`badge ${statusBadge[item.status] || 'badge-gray'} flex-shrink-0`}>{item.status}</span>
                  </div>
                  <div className="flex flex-wrap gap-4 mt-2">
                    <div className="text-xs"><span className="text-slate-500">Issued: </span><span className="text-slate-300">{new Date(item.issue_date).toLocaleDateString()}</span></div>
                    <div className="text-xs"><span className="text-slate-500">Due: </span><span className="text-slate-300">{new Date(item.due_date).toLocaleDateString()}</span></div>
                    {item.return_date && <div className="text-xs"><span className="text-slate-500">Returned: </span><span className="text-slate-300">{new Date(item.return_date).toLocaleDateString()}</span></div>}
                    {item.days_overdue > 0 && <div className="text-xs"><span className="text-rose-400 font-medium">{item.days_overdue} days overdue</span></div>}
                    {item.fine_amount > 0 && <div className="text-xs"><span className="text-slate-500">Fine: </span><span className={item.fine_paid || item.fine_waived ? 'text-emerald-400' : 'text-rose-400'}>${parseFloat(item.fine_amount).toFixed(2)} {item.fine_paid ? '(Paid)' : item.fine_waived ? '(Waived)' : '(Pending)'}</span></div>}
                  </div>
                </div>
              </div>
            </div>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
