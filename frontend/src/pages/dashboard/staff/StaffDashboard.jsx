import { useState, useEffect } from 'react';
import { BookCheck, ArrowLeftRight, BookMarked, DollarSign, AlertCircle, RefreshCw } from 'lucide-react';
import { staffAPI, adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import StatCard from '../../../components/ui/StatCard';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

export default function StaffDashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingOverdue, setMarkingOverdue] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await staffAPI.getActiveIssues({});
      setIssues(r.data.issues);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleMarkOverdue = async () => {
    setMarkingOverdue(true);
    try {
      const r = await staffAPI.markOverdue();
      toast.success(r.data.message);
      load();
    } catch { toast.error('Failed'); }
    finally { setMarkingOverdue(false); }
  };

  const overdue = issues.filter(i => i.is_overdue);
  const dueSoon = issues.filter(i => !i.is_overdue && new Date(i.due_date) - new Date() < 2 * 24 * 60 * 60 * 1000);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">Staff Dashboard</h1><p className="text-sm text-gray-500">Library service operations</p></div>
        <button onClick={handleMarkOverdue} disabled={markingOverdue} className="btn-secondary text-xs">
          <RefreshCw size={14} className={markingOverdue ? 'animate-spin' : ''} /> Sync Overdue
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BookMarked}  label="Active Issues" value={issues.length}      color="blue" />
        <StatCard icon={AlertCircle} label="Overdue"       value={overdue.length}     color="red" />
        <StatCard icon={BookCheck}   label="Due in 2 Days" value={dueSoon.length}     color="yellow" />
        <StatCard icon={DollarSign}  label="Students"      value={issues.length > 0 ? [...new Set(issues.map(i => i.borrower_name))].length : 0} color="purple" />
      </div>

      {/* Overdue section */}
      {overdue.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-rose-400 mb-4 flex items-center gap-2"><AlertCircle size={16} />Overdue Books ({overdue.length})</h3>
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>Book</th><th>Borrower</th><th>Due Date</th><th>Days Overdue</th></tr></thead>
              <tbody>
                {overdue.slice(0, 8).map(i => (
                  <tr key={i.id}>
                    <td><div className="text-sm font-medium text-gray-900">{i.book_title}</div><div className="text-xs text-gray-400 font-mono">{i.book_code}</div></td>
                    <td><div className="text-sm text-gray-900">{i.borrower_name}</div><div className="text-xs text-gray-400">{i.student_id}</div></td>
                    <td className="text-sm text-rose-400">{new Date(i.due_date).toLocaleDateString()}</td>
                    <td><span className="badge badge-red">{i.days_overdue} days</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All active issues */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><BookMarked size={16} className="text-blue-400" />Active Borrows</h3>
        {loading ? (
          <div className="flex justify-center py-8"><LoadingSpinner /></div>
        ) : issues.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No active borrows</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>Issue No.</th><th>Book</th><th>Borrower</th><th>Issue Date</th><th>Due Date</th><th>Status</th></tr></thead>
              <tbody>
                {issues.slice(0, 15).map(i => (
                  <tr key={i.id}>
                    <td className="font-mono text-xs text-blue-400">{i.issue_number}</td>
                    <td><div className="text-sm font-medium text-gray-900 truncate max-w-[150px]">{i.book_title}</div></td>
                    <td><div className="text-sm text-gray-900">{i.borrower_name}</div><div className="text-xs text-gray-400">{i.student_id}</div></td>
                    <td className="text-xs text-gray-500">{new Date(i.issue_date).toLocaleDateString()}</td>
                    <td className={`text-xs font-medium ${i.is_overdue ? 'text-rose-400' : ''}`}>{new Date(i.due_date).toLocaleDateString()}</td>
                    <td><span className={`badge ${i.is_overdue ? 'badge-red' : 'badge-blue'}`}>{i.is_overdue ? `Overdue ${i.days_overdue}d` : 'Active'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
