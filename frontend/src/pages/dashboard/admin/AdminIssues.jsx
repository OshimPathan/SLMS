import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import SearchBar from '../../../components/ui/SearchBar';
import Pagination from '../../../components/ui/Pagination';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

export default function AdminIssues() {
  const [issues, setIssues]   = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getAllIssues({ search, status: statusFilter, page, limit: 20 });
      setIssues(r.data.issues);
      setTotal(r.data.total);
      setTotalPages(r.data.totalPages);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, [search, statusFilter, page]);

  useEffect(() => { load(); }, [load]);

  const statusBadge = { issued: 'badge-blue', returned: 'badge-green', overdue: 'badge-red', lost: 'badge-yellow' };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">All Issues</h1><p className="text-sm text-slate-400">{total} records</p></div>
        <button onClick={load} className="btn-ghost p-2.5"><RefreshCw size={16} /></button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search borrower, book, issue no..." className="flex-1 min-w-48" />
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="input w-44">
          <option value="">All Status</option>
          <option value="issued">Issued</option>
          <option value="overdue">Overdue</option>
          <option value="returned">Returned</option>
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
                  <th>Issue No.</th>
                  <th>Book</th>
                  <th>Borrower</th>
                  <th>Issued By</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Status</th>
                  <th>Fine</th>
                </tr>
              </thead>
              <tbody>
                {issues.length === 0 && <tr><td colSpan={9} className="text-center py-12 text-slate-500">No issues found</td></tr>}
                {issues.map(issue => (
                  <tr key={issue.id}>
                    <td><span className="font-mono text-xs text-blue-400">{issue.issue_number}</span></td>
                    <td>
                      <div className="text-sm font-medium text-white max-w-[160px] truncate">{issue.book_title}</div>
                      <div className="text-xs text-slate-500 font-mono">{issue.book_code}</div>
                    </td>
                    <td>
                      <div className="text-sm text-white">{issue.borrower_name}</div>
                      <div className="text-xs text-slate-500">{issue.student_id || issue.borrower_role}</div>
                    </td>
                    <td className="text-sm text-slate-400">{issue.issued_by_name}</td>
                    <td className="text-xs text-slate-400">{new Date(issue.issue_date).toLocaleDateString()}</td>
                    <td className="text-xs text-slate-400">
                      <span className={new Date(issue.due_date) < new Date() && issue.status !== 'returned' ? 'text-rose-400 font-medium' : ''}>
                        {new Date(issue.due_date).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="text-xs text-slate-400">{issue.return_date ? new Date(issue.return_date).toLocaleDateString() : '—'}</td>
                    <td><span className={`badge ${statusBadge[issue.status] || 'badge-gray'}`}>{issue.status}</span></td>
                    <td className="text-sm">{issue.fine_amount > 0 ? <span className="text-rose-400 font-medium">${parseFloat(issue.fine_amount).toFixed(2)}</span> : <span className="text-slate-600">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-slate-700/30">
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
