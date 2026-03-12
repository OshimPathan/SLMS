import { useState, useEffect, useCallback } from 'react';
import { Send, Bell, RefreshCw } from 'lucide-react';
import { adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import Modal from '../../../components/ui/Modal';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const TYPES = ['general','issued','due_soon','overdue','returned','fine'];

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]  = useState(true);
  const [modal, setModal]      = useState(false);
  const [form, setForm]        = useState({ title: '', message: '', type: 'general', user_id: '' });
  const [saving, setSaving]    = useState(false);
  const [users, setUsers]      = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getNotifications({ limit: 50 });
      setNotifications(r.data.notifications);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    adminAPI.getUsers({ limit: 100 }).then(r => setUsers(r.data.users)).catch(() => {});
  }, []);

  const handleSend = async () => {
    if (!form.title || !form.message) { toast.error('Title and message required'); return; }
    setSaving(true);
    try {
      await adminAPI.sendNotification(form);
      toast.success(form.user_id ? 'Notification sent' : 'Broadcast sent to all users');
      setModal(false);
      setForm({ title: '', message: '', type: 'general', user_id: '' });
      load();
    } catch { toast.error('Failed to send'); }
    finally { setSaving(false); }
  };

  const typeColors = { general:'badge-gray', issued:'badge-blue', due_soon:'badge-yellow', overdue:'badge-red', returned:'badge-green', fine:'badge-yellow', reserved:'badge-purple' };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">Notifications</h1><p className="text-sm text-slate-400">{notifications.length} total notifications</p></div>
        <button onClick={() => setModal(true)} className="btn-primary"><Send size={16} /> Send Notification</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Recipient</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Book</th>
                  <th>Read</th>
                  <th>Sent At</th>
                </tr>
              </thead>
              <tbody>
                {notifications.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-slate-500">No notifications</td></tr>}
                {notifications.map(n => (
                  <tr key={n.id}>
                    <td className="text-sm text-white">{n.user_name}</td>
                    <td className="text-sm text-slate-300 max-w-[200px]">
                      <div className="truncate font-medium">{n.title}</div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">{n.message.split('\n')[0]}</div>
                    </td>
                    <td><span className={`badge ${typeColors[n.type] || 'badge-gray'}`}>{n.type}</span></td>
                    <td className="text-xs text-slate-500">{n.book_title || '—'}</td>
                    <td><span className={`badge ${n.is_read ? 'badge-green' : 'badge-gray'}`}>{n.is_read ? 'Read' : 'Unread'}</span></td>
                    <td className="text-xs text-slate-500">{new Date(n.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Send Notification" size="md">
        <div className="space-y-4">
          <div>
            <label className="label">Recipient</label>
            <select className="input" value={form.user_id} onChange={e => setForm(p => ({ ...p, user_id: e.target.value }))}>
              <option value="">📢 Broadcast to All Users</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
            </select>
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
              {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Title *</label>
            <input className="input" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Notification title" />
          </div>
          <div>
            <label className="label">Message *</label>
            <textarea rows={4} className="input resize-none" value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} placeholder="Notification message..." />
          </div>
        </div>
        <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-slate-700/50">
          <button onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
          <button onClick={handleSend} disabled={saving} className="btn-primary">
            {saving ? 'Sending...' : <><Send size={14} /> Send</>}
          </button>
        </div>
      </Modal>
    </div>
  );
}
