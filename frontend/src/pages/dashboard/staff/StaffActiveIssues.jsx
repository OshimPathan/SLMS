import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, RotateCcw } from 'lucide-react';
import { staffAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import SearchBar from '../../../components/ui/SearchBar';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Modal from '../../../components/ui/Modal';

export default function StaffActiveIssues() {
  const [issues, setIssues]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [renewModal, setRenewModal] = useState(null);
  const [renewing, setRenewing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await staffAPI.getActiveIssues({ search, status: statusFilter });
      setIssues(r.data.issues);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const handleRenew = async () => {
    setRenewing(true);
    try {
      const r = await staffAPI.renewBook({ issue_id: renewModal.id });
      toast.success(`Renewed! New due date: ${new Date(r.data.new_due_date).toLocaleDateString()}`);
      setRenewModal(null); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to renew'); }
    finally { setRenewing(false); }
  };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">Active Issues</h1><p className="text-sm text-gray-500">{issues.length} records</p></div>
        <button onClick={load} className="btn-ghost p-2.5"><RefreshCw size={16} /></button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search name, book, issue no..." className="flex-1 min-w-48" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input w-44">
          <option value="">All Active</option>
          <option value="issued">Current</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr><th>Issue No.</th><th>Book</th><th>Borrower</th><th>Issued</th><th>Due</th><th>Renewals</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {issues.length === 0 && <tr><td colSpan={8} className="text-center py-12 text-gray-400">No active issues</td></tr>}
                {issues.map(i => (
                  <tr key={i.id}>
                    <td className="font-mono text-xs text-blue-400">{i.issue_number}</td>
                    <td>
                      <div className="text-sm font-medium text-gray-900 truncate max-w-[160px]">{i.book_title}</div>
                      <div className="text-xs text-gray-400 font-mono">{i.book_code}</div>
                    </td>
                    <td>
                      <div className="text-sm text-gray-900">{i.borrower_name}</div>
                      <div className="text-xs text-gray-400">{i.student_id}</div>
                    </td>
                    <td className="text-xs text-gray-500">{new Date(i.issue_date).toLocaleDateString()}</td>
                    <td><span className={`text-xs font-medium ${i.is_overdue ? 'text-rose-400' : ''}`}>{new Date(i.due_date).toLocaleDateString()}</span></td>
                    <td className="text-xs text-gray-500">{i.renewal_count}/2</td>
                    <td><span className={`badge ${i.is_overdue ? 'badge-red' : 'badge-blue'}`}>{i.is_overdue ? `Overdue ${i.days_overdue}d` : 'Active'}</span></td>
                    <td>
                      <button onClick={() => setRenewModal(i)} disabled={i.renewal_count >= 2} className="btn-ghost p-1.5 text-gray-400 hover:text-cyan-400 disabled:opacity-30" title="Renew">
                        <RotateCcw size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!renewModal} onClose={() => setRenewModal(null)} title="Renew Book" size="sm">
        <p className="text-gray-700 mb-2">Renew <span className="font-semibold text-gray-900">"{renewModal?.book_title}"</span> for <span className="font-semibold text-gray-900">{renewModal?.borrower_name}</span>?</p>
        <p className="text-sm text-gray-400 mb-6">This will extend the due date by the standard borrow period. Renewal {renewModal?.renewal_count + 1}/2.</p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setRenewModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleRenew} disabled={renewing} className="btn-cyan">{renewing ? 'Renewing...' : 'Confirm Renewal'}</button>
        </div>
      </Modal>
    </div>
  );
}
