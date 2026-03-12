import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Tag } from 'lucide-react';
import { adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import Modal from '../../../components/ui/Modal';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const ICONS = ['Book','Monitor','Brain','BarChart2','Wifi','Calculator','BookOpen','Globe','Atom','FlaskConical','TrendingUp','Wrench','Heart','Scale','Briefcase'];
const COLORS = ['#3b82f6','#8b5cf6','#06b6d4','#f59e0b','#10b981','#ec4899','#f97316','#6366f1','#84cc16','#14b8a6','#fb7185','#a78bfa','#f43f5e','#d97706','#0ea5e9'];

const EMPTY = { name: '', description: '', color: '#3b82f6', icon: 'Book' };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modal, setModal]           = useState({ open: false, mode: 'add', cat: null });
  const [form, setForm]             = useState(EMPTY);
  const [saving, setSaving]         = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const load = () => {
    setLoading(true);
    adminAPI.getCategories().then(r => setCategories(r.data.categories)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openAdd  = () => { setForm(EMPTY); setModal({ open: true, mode: 'add' }); };
  const openEdit = cat => { setForm({ name: cat.name, description: cat.description||'', color: cat.color||'#3b82f6', icon: cat.icon||'Book' }); setModal({ open: true, mode: 'edit', cat }); };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Category name required'); return; }
    setSaving(true);
    try {
      if (modal.mode === 'add') { await adminAPI.createCategory(form); toast.success('Category created'); }
      else { await adminAPI.updateCategory(modal.cat.id, form); toast.success('Category updated'); }
      setModal({ open: false, mode: 'add', cat: null });
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    try { await adminAPI.deleteCategory(id); toast.success('Category deleted'); setDeleteConfirm(null); load(); }
    catch (err) { toast.error(err.response?.data?.error || 'Delete failed'); }
  };

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">Categories</h1><p className="text-sm text-slate-400">{categories.length} categories</p></div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Category</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(cat => (
            <div key={cat.id} className="card p-5 flex items-start gap-4 hover:border-slate-600/60 transition-all">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                style={{ backgroundColor: cat.color + '22', border: `1.5px solid ${cat.color}44` }}>
                <Tag size={20} style={{ color: cat.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-white">{cat.name}</div>
                <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{cat.description || 'No description'}</div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="badge badge-blue">{cat.book_count} books</span>
                  <span className={`badge ${cat.is_active ? 'badge-green' : 'badge-gray'}`}>{cat.is_active ? 'Active' : 'Inactive'}</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <button onClick={() => openEdit(cat)} className="btn-ghost p-1.5 text-slate-500 hover:text-blue-400"><Edit2 size={14} /></button>
                <button onClick={() => setDeleteConfirm(cat)} className="btn-ghost p-1.5 text-slate-500 hover:text-rose-400"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal.open} onClose={() => setModal({ open: false, mode: 'add', cat: null })} title={modal.mode === 'add' ? 'Add Category' : 'Edit Category'} size="sm">
        <div className="space-y-4">
          <div>
            <label className="label">Name *</label>
            <input className="input" value={form.name} onChange={e => setF('name', e.target.value)} placeholder="Category name" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows={2} className="input resize-none" value={form.description} onChange={e => setF('description', e.target.value)} placeholder="Brief description" />
          </div>
          <div>
            <label className="label">Color</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {COLORS.map(c => (
                <button key={c} onClick={() => setF('color', c)}
                  className={`w-7 h-7 rounded-lg transition-transform hover:scale-110 ${form.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800' : ''}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-slate-700/50">
          <button onClick={() => setModal({ open: false, mode: 'add', cat: null })} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : modal.mode === 'add' ? 'Create' : 'Update'}
          </button>
        </div>
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Category" size="sm">
        <p className="text-slate-300 mb-6">Delete <span className="font-semibold text-white">"{deleteConfirm?.name}"</span>? Books in this category will be uncategorized.</p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
          <button onClick={() => handleDelete(deleteConfirm.id)} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
