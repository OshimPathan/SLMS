import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, UserX, UserCheck, Search, Shield, BookOpen, Users } from 'lucide-react';
import { adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import Modal from '../../../components/ui/Modal';
import SearchBar from '../../../components/ui/SearchBar';
import Pagination from '../../../components/ui/Pagination';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const EMPTY_USER = { name: '', email: '', password: '', role: 'student', student_id: '', staff_id: '', department: '', phone: '' };

export default function AdminUsers() {
  const [users, setUsers]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [modal, setModal]     = useState({ open: false, mode: 'add', user: null });
  const [form, setForm]       = useState(EMPTY_USER);
  const [saving, setSaving]   = useState(false);
  const [toggleTarget, setToggleTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getUsers({ search, role: roleFilter, page, limit: 15 });
      setUsers(r.data.users);
      setTotal(r.data.total);
      setTotalPages(r.data.totalPages);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [search, roleFilter, page]);

  useEffect(() => { load(); }, [load]);

  const openAdd  = () => { setForm(EMPTY_USER); setModal({ open: true, mode: 'add' }); };
  const openEdit = u => { setForm({ ...EMPTY_USER, ...u, password: '' }); setModal({ open: true, mode: 'edit', user: u }); };

  const handleSave = async () => {
    if (!form.name || !form.email) { toast.error('Name and email are required'); return; }
    if (modal.mode === 'add' && !form.password) { toast.error('Password is required'); return; }
    setSaving(true);
    try {
      if (modal.mode === 'add') { await adminAPI.createUser(form); toast.success('User created'); }
      else { await adminAPI.updateUser(modal.user.id, form); toast.success('User updated'); }
      setModal({ open: false, mode: 'add', user: null });
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleToggle = async u => {
    try {
      await adminAPI.updateUser(u.id, { is_active: !u.is_active });
      toast.success(u.is_active ? 'User deactivated' : 'User activated');
      setToggleTarget(null); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const roleIcon = { admin: <Shield size={14} className="text-cyan-400" />, staff: <BookOpen size={14} className="text-blue-400" />, student: <Users size={14} className="text-purple-400" /> };
  const roleBadge = { admin: 'badge-cyan', staff: 'badge-blue', student: 'badge-purple' };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">User Management</h1><p className="text-sm text-slate-400">{total} users registered</p></div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add User</button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search name, email, ID..." className="flex-1 min-w-48" />
        <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }} className="input w-44">
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="staff">Staff</option>
          <option value="student">Student</option>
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
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>ID</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Last Login</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && <tr><td colSpan={8} className="text-center py-12 text-slate-500">No users found</td></tr>}
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium text-white text-sm">{u.name}</span>
                      </div>
                    </td>
                    <td className="text-slate-400 text-sm">{u.email}</td>
                    <td><span className={`badge ${roleBadge[u.role] || 'badge-gray'} gap-1`}>{roleIcon[u.role]}{u.role}</span></td>
                    <td className="font-mono text-xs text-slate-500">{u.student_id || u.staff_id || '—'}</td>
                    <td className="text-xs text-slate-500">{u.department || '—'}</td>
                    <td><span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td className="text-xs text-slate-500">{u.last_login ? new Date(u.last_login).toLocaleDateString() : 'Never'}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(u)} className="btn-ghost p-1.5 text-slate-500 hover:text-blue-400"><Edit2 size={14} /></button>
                        <button onClick={() => setToggleTarget(u)} className={`btn-ghost p-1.5 text-slate-500 ${u.is_active ? 'hover:text-rose-400' : 'hover:text-emerald-400'}`}>
                          {u.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
                        </button>
                      </div>
                    </td>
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

      <Modal open={modal.open} onClose={() => setModal({ open: false, mode: 'add', user: null })} title={modal.mode === 'add' ? 'Add New User' : 'Edit User'} size="md">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Full Name *</label>
            <input className="input" value={form.name} onChange={e => setF('name', e.target.value)} placeholder="Full name" />
          </div>
          <div>
            <label className="label">Email *</label>
            <input type="email" className="input" value={form.email} onChange={e => setF('email', e.target.value)} placeholder="email@example.com" />
          </div>
          {modal.mode === 'add' && (
            <div>
              <label className="label">Password *</label>
              <input type="password" className="input" value={form.password} onChange={e => setF('password', e.target.value)} placeholder="Min 6 characters" />
            </div>
          )}
          <div>
            <label className="label">Role</label>
            <select className="input" value={form.role} onChange={e => setF('role', e.target.value)}>
              <option value="student">Student</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label className="label">Department</label>
            <input className="input" value={form.department} onChange={e => setF('department', e.target.value)} placeholder="Department" />
          </div>
          <div>
            <label className="label">{form.role === 'student' ? 'Student ID' : 'Staff ID'}</label>
            <input className="input" value={form.role === 'student' ? form.student_id : form.staff_id}
              onChange={e => setF(form.role === 'student' ? 'student_id' : 'staff_id', e.target.value)}
              placeholder={form.role === 'student' ? 'STU-2024-001' : 'STF-001'} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={e => setF('phone', e.target.value)} placeholder="+1-555-0100" />
          </div>
        </div>
        <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-slate-700/50">
          <button onClick={() => setModal({ open: false, mode: 'add', user: null })} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? 'Saving...' : modal.mode === 'add' ? 'Create User' : 'Save'}</button>
        </div>
      </Modal>

      <Modal open={!!toggleTarget} onClose={() => setToggleTarget(null)} title={toggleTarget?.is_active ? 'Deactivate User' : 'Activate User'} size="sm">
        <p className="text-slate-300 mb-6">
          {toggleTarget?.is_active ? 'Deactivate' : 'Activate'} <span className="font-semibold text-white">{toggleTarget?.name}</span>?
        </p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setToggleTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={() => handleToggle(toggleTarget)} className={toggleTarget?.is_active ? 'btn-danger' : 'btn-success'}>
            {toggleTarget?.is_active ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
