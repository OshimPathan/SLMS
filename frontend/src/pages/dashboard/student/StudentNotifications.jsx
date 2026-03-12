import { useState, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { studentAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const TYPE_ICONS = { issued: '📚', due_soon: '⏰', overdue: '🚨', returned: '✅', reserved: '📌', fine: '💰', general: '📢' };
const TYPE_COLORS = { issued: 'border-blue-500/30 bg-blue-500/5', due_soon: 'border-amber-500/30 bg-amber-500/5', overdue: 'border-rose-500/30 bg-rose-500/5', returned: 'border-emerald-500/30 bg-emerald-500/5', reserved: 'border-purple-500/30 bg-purple-500/5', fine: 'border-amber-500/30 bg-amber-500/5', general: 'border-slate-600/30' };

export default function StudentNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread]   = useState(0);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const r = await studentAPI.getNotifications();
      setNotifications(r.data.notifications); setUnread(r.data.unread_count);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const markAllRead = async () => {
    try {
      await studentAPI.markAllRead();
      setUnread(0);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch { toast.error('Failed'); }
  };

  const markRead = async (id) => {
    try {
      await studentAPI.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnread(v => Math.max(0, v - 1));
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">Notifications</h1><p className="text-sm text-slate-400">{unread} unread</p></div>
        {unread > 0 && (
          <button onClick={markAllRead} className="btn-secondary gap-2 text-sm">
            <CheckCheck size={16} /> Mark All Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : notifications.length === 0 ? (
        <div className="card p-12 text-center">
          <Bell size={40} className="mx-auto text-slate-700 mb-3" />
          <p className="text-slate-500">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n.id}
              className={`card p-4 border cursor-pointer transition-all ${TYPE_COLORS[n.type] || ''} ${!n.is_read ? 'ring-1 ring-blue-500/20' : ''}`}
              onClick={() => !n.is_read && markRead(n.id)}>
              <div className="flex items-start gap-3">
                <span className="text-xl flex-shrink-0 mt-0.5">{TYPE_ICONS[n.type] || '📢'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`text-sm font-semibold ${!n.is_read ? 'text-white' : 'text-slate-300'}`}>{n.title}</div>
                    {!n.is_read && <div className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0 mt-1.5" />}
                  </div>
                  <div className="text-xs text-slate-400 mt-1 whitespace-pre-line">{n.message}</div>
                  <div className="text-[10px] text-slate-600 mt-2">{new Date(n.created_at).toLocaleString()}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
