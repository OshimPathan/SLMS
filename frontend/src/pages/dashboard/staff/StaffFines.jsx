import { useState, useEffect } from 'react';
import { DollarSign, CheckCircle } from 'lucide-react';
import { adminAPI, staffAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import Modal from '../../../components/ui/Modal';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

export default function StaffFines() {
  const [fines, setFines]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [collectModal, setCollectModal] = useState(null);
  const [collecting, setCollecting]     = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getAllFines({ status: 'pending' });
      setFines(r.data.fines);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };
  useEffect(load, []);

  const handleCollect = async () => {
    setCollecting(true);
    try {
      await staffAPI.collectFine({ fine_id: collectModal.id, amount_collected: collectModal.amount });
      toast.success(`Fine of $${parseFloat(collectModal.amount).toFixed(2)} collected!`);
      setCollectModal(null); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setCollecting(false); }
  };

  const total = fines.reduce((s, f) => s + parseFloat(f.amount), 0);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Collect Fines</h1>
          <p className="text-sm text-gray-500">Pending: <span className="text-rose-400 font-semibold">${total.toFixed(2)}</span></p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr><th>Fine No.</th><th>Student</th><th>Book</th><th>Days Overdue</th><th>Amount</th><th>Date</th><th>Action</th></tr>
              </thead>
              <tbody>
                {fines.length === 0 && <tr><td colSpan={7} className="text-center py-12 text-gray-400">No pending fines</td></tr>}
                {fines.map(f => (
                  <tr key={f.id}>
                    <td className="font-mono text-xs text-amber-400">{f.fine_number}</td>
                    <td><div className="text-sm text-gray-900">{f.user_name}</div><div className="text-xs text-gray-400">{f.student_id}</div></td>
                    <td className="text-sm text-gray-500">{f.book_title || '—'}</td>
                    <td className="text-sm text-rose-400 font-medium">{f.days_overdue} days</td>
                    <td className="text-sm font-bold text-gray-900">${parseFloat(f.amount).toFixed(2)}</td>
                    <td className="text-xs text-gray-400">{new Date(f.created_at).toLocaleDateString()}</td>
                    <td>
                      <button onClick={() => setCollectModal(f)} className="btn-success btn-sm gap-1">
                        <DollarSign size={13} /> Collect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!collectModal} onClose={() => setCollectModal(null)} title="Collect Fine Payment" size="sm">
        <div className="text-center space-y-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-amber-500/20 flex items-center justify-center mx-auto">
            <DollarSign size={28} className="text-amber-400" />
          </div>
          <div>
            <div className="text-gray-900 font-medium">{collectModal?.user_name}</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">${parseFloat(collectModal?.amount || 0).toFixed(2)}</div>
            <div className="text-sm text-gray-500 mt-1">{collectModal?.fine_number}</div>
          </div>
        </div>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setCollectModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleCollect} disabled={collecting} className="btn-success">
            {collecting ? 'Processing...' : <><CheckCircle size={16} /> Mark as Collected</>}
          </button>
        </div>
      </Modal>
    </div>
  );
}
