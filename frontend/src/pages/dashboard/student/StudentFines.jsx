import { useState, useEffect } from 'react';
import { DollarSign, AlertCircle } from 'lucide-react';
import { studentAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

export default function StudentFines() {
  const [fines, setFines]         = useState([]);
  const [totalPending, setTotal]  = useState(0);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    studentAPI.getFines().then(r => {
      setFines(r.data.fines); setTotal(r.data.total_pending);
    }).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const statusBadge = { pending: 'badge-yellow', paid: 'badge-green', waived: 'badge-gray' };

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">My Fines</h1></div>

      {totalPending > 0 && (
        <div className="card p-5 bg-rose-500/5 border-rose-500/30 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-rose-500/20"><AlertCircle size={22} className="text-rose-400" /></div>
          <div>
            <div className="font-bold text-rose-300 text-lg">${totalPending.toFixed(2)} outstanding</div>
            <p className="text-sm text-slate-400">Please visit the library desk to pay your fines.</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : fines.length === 0 ? (
        <div className="card p-12 text-center">
          <DollarSign size={40} className="mx-auto text-slate-700 mb-3" />
          <p className="text-slate-500">No fines on record</p>
        </div>
      ) : (
        <div className="space-y-3">
          {fines.map(f => (
            <div key={f.id} className="card p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-amber-400">{f.fine_number}</span>
                    <span className={`badge ${statusBadge[f.status] || 'badge-gray'}`}>{f.status}</span>
                  </div>
                  <div className="text-sm font-medium text-white">{f.book_title || 'Library Fine'}</div>
                  <div className="text-xs text-slate-500 mt-1">{f.reason}</div>
                  <div className="text-xs text-slate-600 mt-1">{new Date(f.created_at).toLocaleDateString()}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className={`text-xl font-bold ${f.status === 'pending' ? 'text-rose-400' : f.status === 'paid' ? 'text-emerald-400' : 'text-slate-500'}`}>
                    ${parseFloat(f.amount).toFixed(2)}
                  </div>
                  {f.days_overdue > 0 && <div className="text-xs text-slate-500">{f.days_overdue} days overdue</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
