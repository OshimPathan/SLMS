import { useState, useEffect, useCallback } from 'react';
import { DollarSign, CheckCircle, X } from 'lucide-react';
import { adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import Modal from '../../../components/ui/Modal';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

export default function AdminFines() {
  const [fines, setFines]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [waiveModal, setWaiveModal] = useState(null);
  const [waivereason, setWaiveReason] = useState('');
  const [saving, setSaving]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getAllFines({ status: statusFilter });
      setFines(r.data.fines);
    } catch { toast.error('Failed to load fines'); }
    finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  const handleWaive = async () => {
    setSaving(true);
    try {
      await adminAPI.waiveFine(waiveModal.id, { reason: waivereason });
      toast.success('Fine waived');
      setWaiveModal(null); setWaiveReason(''); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  };

  const totalPending = fines.filter(f => f.status === 'pending').reduce((s, f) => s + parseFloat(f.amount), 0);
  const statusBadge = { pending: 'badge-yellow', paid: 'badge-green', waived: 'badge-gray' };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Fine Management</h1>
          <p className="text-sm text-gray-500">Total pending: <span className="text-rose-400 font-semibold">${totalPending.toFixed(2)}</span></p>
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input w-44">
          <option value="">All Fines</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="waived">Waived</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Fine No.</th>
                  <th>Student</th>
                  <th>Book</th>
                  <th>Days Overdue</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {fines.length === 0 && <tr><td colSpan={8} className="text-center py-12 text-gray-400">No fines found</td></tr>}
                {fines.map(f => (
                  <tr key={f.id}>
                    <td><span className="font-mono text-xs text-amber-400">{f.fine_number}</span></td>
                    <td>
                      <div className="text-sm text-gray-900">{f.user_name}</div>
                      <div className="text-xs text-gray-400">{f.student_id || '—'}</div>
                    </td>
                    <td className="text-sm text-gray-500 max-w-[160px] truncate">{f.book_title || '—'}</td>
                    <td className="text-sm text-rose-400 font-medium">{f.days_overdue} days</td>
                    <td className="text-sm font-bold text-gray-900">${parseFloat(f.amount).toFixed(2)}</td>
                    <td><span className={`badge ${statusBadge[f.status] || 'badge-gray'}`}>{f.status}</span></td>
                    <td className="text-xs text-gray-400">{new Date(f.created_at).toLocaleDateString()}</td>
                    <td>
                      {f.status === 'pending' && (
                        <button onClick={() => { setWaiveModal(f); setWaiveReason(''); }} className="btn-ghost p-1.5 text-gray-400 hover:text-emerald-600 text-xs gap-1">
                          <CheckCircle size={14} /> Waive
                        </button>
                      )}
                      {f.status !== 'pending' && <span className="text-gray-500 text-xs">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!waiveModal} onClose={() => setWaiveModal(null)} title="Waive Fine" size="sm">
        <p className="text-gray-700 mb-3">Waive fine of <span className="font-bold text-gray-900">${parseFloat(waiveModal?.amount || 0).toFixed(2)}</span> for <span className="font-semibold text-gray-900">{waiveModal?.user_name}</span>?</p>
        <div>
          <label className="label">Reason (optional)</label>
          <textarea rows={2} className="input resize-none" value={waivereason} onChange={e => setWaiveReason(e.target.value)} placeholder="Reason for waiver..." />
        </div>
        <div className="flex gap-3 justify-end mt-4">
          <button onClick={() => setWaiveModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleWaive} disabled={saving} className="btn-success">{saving ? 'Processing...' : 'Waive Fine'}</button>
        </div>
      </Modal>
    </div>
  );
}
