import { useState, useEffect } from 'react';
import { Activity, RefreshCw } from 'lucide-react';
import { adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import Pagination from '../../../components/ui/Pagination';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const ACTION_COLORS = {
  BOOK_ADDED: 'badge-blue', BOOK_UPDATED: 'badge-cyan', BOOK_DELETED: 'badge-red',
  BOOK_ISSUED: 'badge-green', BOOK_RETURNED: 'badge-blue', USER_CREATED: 'badge-purple',
  SETTINGS_UPDATED: 'badge-yellow',
};

export default function AdminActivityLogs() {
  const [logs, setLogs]     = useState([]);
  const [total, setTotal]   = useState(0);
  const [page, setPage]     = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = async (p = page) => {
    setLoading(true);
    try {
      const r = await adminAPI.getActivityLogs({ page: p, limit: 50 });
      setLogs(r.data.logs);
      setTotal(r.data.total);
      setTotalPages(r.data.totalPages);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(page); }, [page]);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">Activity Logs</h1><p className="text-sm text-gray-500">{total} log entries</p></div>
        <button onClick={() => load()} className="btn-ghost p-2.5"><RefreshCw size={16} /></button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Description</th>
                  <th>User</th>
                  <th>Role</th>
                  <th>Entity</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-gray-400">No logs found</td></tr>}
                {logs.map(log => (
                  <tr key={log.id}>
                    <td><span className={`badge ${ACTION_COLORS[log.action] || 'badge-gray'}`}>{log.action}</span></td>
                    <td className="text-sm text-gray-700 max-w-[240px] truncate">{log.description || '—'}</td>
                    <td className="text-sm text-gray-900">{log.user_name || 'System'}</td>
                    <td><span className="badge badge-gray">{log.user_role || '—'}</span></td>
                    <td className="text-xs text-gray-400 font-mono">{log.entity ? `${log.entity}` : '—'}</td>
                    <td className="text-xs text-gray-400">{new Date(log.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-gray-200">
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
