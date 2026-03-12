import { useState, useEffect } from 'react';
import { Bookmark, X, BookOpen } from 'lucide-react';
import { studentAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const STATUS_COLORS = { pending: 'badge-yellow', ready: 'badge-green', collected: 'badge-blue', cancelled: 'badge-gray', expired: 'badge-red' };
const STATUS_ICONS  = { pending: '⏳', ready: '✅', collected: '📚', cancelled: '❌', expired: '⌛' };

export default function StudentReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading]  = useState(true);
  const [cancelling, setCancelling] = useState(null);

  const load = async () => {
    try {
      const r = await studentAPI.dashboard();
      setReservations(r.data.reservations || []);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleCancel = async (id) => {
    setCancelling(id);
    try {
      await studentAPI.cancelReservation(id);
      toast.success('Reservation cancelled');
      setReservations(prev => prev.filter(r => r.id !== id));
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setCancelling(null); }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">My Reservations</h1><p className="text-sm text-slate-400">{reservations.length} active</p></div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : reservations.length === 0 ? (
        <div className="card p-12 text-center">
          <Bookmark size={40} className="mx-auto text-slate-700 mb-3" />
          <p className="text-slate-500">No active reservations</p>
          <p className="text-xs text-slate-600 mt-2">Browse books and reserve to be notified when available</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reservations.map(r => (
            <div key={r.id} className="card p-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-700/60 flex items-center justify-center flex-shrink-0">
                  <BookOpen size={22} className="text-purple-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-white">{r.title}</div>
                      <div className="text-sm text-slate-400">{r.author}</div>
                    </div>
                    <span className={`badge ${STATUS_COLORS[r.status] || 'badge-gray'} flex-shrink-0`}>
                      {STATUS_ICONS[r.status]} {r.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 mt-2">
                    <div className="text-xs"><span className="text-slate-500">Reserved: </span><span className="text-slate-300">{new Date(r.reservation_date).toLocaleDateString()}</span></div>
                    <div className="text-xs"><span className="text-slate-500">Expires: </span><span className="text-slate-300">{new Date(r.expiry_date).toLocaleDateString()}</span></div>
                    <span className="font-mono text-xs text-purple-400">{r.reservation_number}</span>
                  </div>
                  {r.status === 'ready' && (
                    <div className="mt-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-300">
                      📬 Your book is ready! Please collect from the library desk before expiry.
                    </div>
                  )}
                </div>
                {(r.status === 'pending' || r.status === 'ready') && (
                  <button onClick={() => handleCancel(r.id)} disabled={cancelling === r.id}
                    className="btn-ghost p-1.5 text-slate-500 hover:text-rose-400 flex-shrink-0">
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
