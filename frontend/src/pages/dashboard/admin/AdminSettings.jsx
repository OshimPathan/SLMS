import { useState, useEffect } from 'react';
import { Save, Settings, DollarSign, Book, Users, Clock } from 'lucide-react';
import { adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

export default function AdminSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [form, setForm]         = useState({});

  useEffect(() => {
    adminAPI.getSettings().then(r => {
      setSettings(r.data.settings);
      const f = {};
      Object.entries(r.data.settings).forEach(([k, v]) => { f[k] = v.value; });
      setForm(f);
    }).catch(() => toast.error('Failed to load settings')).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminAPI.updateSettings(form);
      toast.success('Settings saved');
    } catch { toast.error('Failed to save settings'); }
    finally { setSaving(false); }
  };

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const groups = [
    {
      label: 'Library Information',
      icon: Settings,
      color: 'text-blue-400',
      keys: ['library_name', 'library_email', 'library_phone'],
      type: 'text',
    },
    {
      label: 'Borrowing Rules',
      icon: Book,
      color: 'text-cyan-400',
      keys: ['max_borrow_days', 'max_books_student', 'max_books_staff'],
      type: 'number',
    },
    {
      label: 'Fine Configuration',
      icon: DollarSign,
      color: 'text-amber-400',
      keys: ['fine_per_day', 'currency_symbol'],
      type: 'mixed',
    },
    {
      label: 'Alerts & Notifications',
      icon: Clock,
      color: 'text-purple-400',
      keys: ['due_soon_alert_days', 'reservation_expiry'],
      type: 'number',
    },
  ];

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="page-title">Library Settings</h1>
        <p className="text-sm text-slate-400">Configure library rules and preferences</p>
      </div>

      {groups.map(({ label, icon: Icon, color, keys }) => (
        <div key={label} className="card p-6">
          <div className="flex items-center gap-2 mb-5 pb-3 border-b border-slate-700/50">
            <Icon size={18} className={color} />
            <h2 className="font-semibold text-white">{label}</h2>
          </div>
          <div className="space-y-4">
            {keys.map(key => (
              <div key={key}>
                <label className="label">{settings[key]?.description || key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</label>
                <input
                  className="input max-w-xs"
                  type={key.includes('fine') || key.includes('max') || key.includes('days') || key.includes('expiry') || key.includes('alert') ? 'number' : 'text'}
                  value={form[key] || ''}
                  onChange={e => setF(key, e.target.value)}
                  min={0}
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="flex justify-end">
        <button onClick={handleSave} disabled={saving} className="btn-primary btn-lg">
          {saving ? 'Saving...' : <><Save size={16} /> Save Settings</>}
        </button>
      </div>
    </div>
  );
}
