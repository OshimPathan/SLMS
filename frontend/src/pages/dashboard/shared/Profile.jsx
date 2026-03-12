import { useState } from 'react';
import { User, Lock, Save, Camera } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { authAPI } from '../../../lib/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '', phone: user?.phone || '', department: user?.department || '',
    address: user?.address || '', avatar_url: user?.avatar_url || '',
  });
  const [passForm, setPassForm] = useState({ current_password: '', new_password: '', confirm: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass]       = useState(false);

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const r = await authAPI.updateProfile(profileForm);
      updateUser(r.data.user);
      toast.success('Profile updated');
    } catch { toast.error('Failed to update profile'); }
    finally { setSavingProfile(false); }
  };

  const handleChangePassword = async () => {
    if (!passForm.current_password || !passForm.new_password) { toast.error('All fields required'); return; }
    if (passForm.new_password !== passForm.confirm) { toast.error('New passwords do not match'); return; }
    if (passForm.new_password.length < 6) { toast.error('Password must be at least 6 chars'); return; }
    setSavingPass(true);
    try {
      await authAPI.changePassword({ current_password: passForm.current_password, new_password: passForm.new_password });
      toast.success('Password changed');
      setPassForm({ current_password: '', new_password: '', confirm: '' });
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSavingPass(false); }
  };

  const roleColors = { admin: 'from-cyan-500 to-blue-600', staff: 'from-blue-500 to-cyan-600', student: 'from-purple-500 to-blue-600' };

  return (
    <div className="space-y-6 max-w-2xl">
      <div><h1 className="page-title">My Profile</h1></div>

      {/* Avatar & basic info */}
      <div className="card p-6">
        <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-200">
          <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${roleColors[user?.role] || 'from-blue-500 to-cyan-500'} flex items-center justify-center text-white text-3xl font-bold flex-shrink-0`}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`badge ${user?.role === 'admin' ? 'badge-cyan' : user?.role === 'staff' ? 'badge-blue' : 'badge-purple'} uppercase text-xs`}>{user?.role}</span>
              {user?.student_id && <span className="badge badge-gray font-mono">{user.student_id}</span>}
              {user?.staff_id && <span className="badge badge-gray font-mono">{user.staff_id}</span>}
            </div>
          </div>
        </div>

        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><User size={16} className="text-blue-400" />Profile Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Full Name</label>
            <input className="input" value={profileForm.name} onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={profileForm.phone} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} placeholder="+1-555-0100" />
          </div>
          <div>
            <label className="label">Department</label>
            <input className="input" value={profileForm.department} onChange={e => setProfileForm(p => ({ ...p, department: e.target.value }))} placeholder="Your department" />
          </div>
          <div>
            <label className="label">Avatar URL</label>
            <input className="input" value={profileForm.avatar_url} onChange={e => setProfileForm(p => ({ ...p, avatar_url: e.target.value }))} placeholder="https://..." />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address</label>
            <textarea rows={2} className="input resize-none" value={profileForm.address} onChange={e => setProfileForm(p => ({ ...p, address: e.target.value }))} placeholder="Your address" />
          </div>
        </div>
        <div className="flex justify-end mt-5">
          <button onClick={handleSaveProfile} disabled={savingProfile} className="btn-primary">
            {savingProfile ? 'Saving...' : <><Save size={15} /> Save Profile</>}
          </button>
        </div>
      </div>

      {/* Change password */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Lock size={16} className="text-cyan-400" />Change Password</h3>
        <div className="space-y-4 max-w-sm">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input" value={passForm.current_password} onChange={e => setPassForm(p => ({ ...p, current_password: e.target.value }))} />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input" value={passForm.new_password} onChange={e => setPassForm(p => ({ ...p, new_password: e.target.value }))} />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input type="password" className="input" value={passForm.confirm} onChange={e => setPassForm(p => ({ ...p, confirm: e.target.value }))} />
          </div>
        </div>
        <div className="flex justify-start mt-5">
          <button onClick={handleChangePassword} disabled={savingPass} className="btn-cyan">
            {savingPass ? 'Changing...' : <><Lock size={15} /> Change Password</>}
          </button>
        </div>
      </div>

      {/* Account info (read-only) */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Account Information</h3>
        <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-sm">
          {[
            ['Email', user?.email], ['Role', user?.role],
            ['Member Since', user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'],
            ['Last Login', user?.last_login ? new Date(user.last_login).toLocaleString() : 'First login'],
          ].map(([k, v]) => (
            <div key={k}><span className="text-gray-400 text-xs block">{k}</span><span className="text-gray-700">{v}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}
