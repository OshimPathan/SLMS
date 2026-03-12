import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, BookOpen, QrCode, RefreshCw, Upload } from 'lucide-react';
import { adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import Modal from '../../../components/ui/Modal';
import SearchBar from '../../../components/ui/SearchBar';
import Pagination from '../../../components/ui/Pagination';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const EMPTY_BOOK = {
  title: '', author: '', isbn: '', category_id: '', publisher: '', edition: '',
  language: 'English', total_copies: 1, shelf_location: '', description: '',
  cover_url: '', condition: 'good', publication_year: '', pages: '', ebook_url: '',
};

export default function AdminBooks() {
  const [books, setBooks]         = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterAvail, setFilterAvail] = useState('');
  const [modal, setModal]         = useState({ open: false, mode: 'add', book: null });
  const [form, setForm]           = useState(EMPTY_BOOK);
  const [saving, setSaving]       = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [qrModal, setQrModal]     = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getBooks({ search, category: filterCat, available: filterAvail, page, limit: 15 });
      setBooks(r.data.books);
      setTotal(r.data.total);
      setTotalPages(r.data.totalPages);
    } catch { toast.error('Failed to load books'); }
    finally { setLoading(false); }
  }, [search, filterCat, filterAvail, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    adminAPI.getCategories().then(r => setCategories(r.data.categories)).catch(() => {});
  }, []);

  const openAdd  = () => { setForm(EMPTY_BOOK); setModal({ open: true, mode: 'add' }); };
  const openEdit = (book) => {
    // Extract category_id from populated category object or raw id
    const catId = book.category_id || (typeof book.category === 'object' ? (book.category?.id || book.category?._id || '') : (book.category || ''));
    setForm({
      title:            book.title || '',
      author:           book.author || '',
      isbn:             book.isbn || '',
      category_id:      catId,
      publisher:        book.publisher || '',
      edition:          book.edition || '',
      language:         book.language || 'English',
      total_copies:     book.total_copies ?? book.totalCopies ?? 1,
      shelf_location:   book.shelf_location ?? book.shelfLocation ?? '',
      description:      book.description || '',
      cover_url:        book.cover_url ?? book.coverUrl ?? '',
      condition:        book.condition || 'good',
      publication_year: book.publication_year ?? book.publicationYear ?? '',
      pages:            book.pages || '',
      ebook_url:        book.ebook_url ?? book.ebookUrl ?? '',
    });
    setModal({ open: true, mode: 'edit', book });
  };
  const closeModal = () => setModal({ open: false, mode: 'add', book: null });

  const handleSave = async () => {
    if (!form.title || !form.author) { toast.error('Title and author are required'); return; }
    setSaving(true);
    try {
      // Transform form (snake_case) to API payload (camelCase)
      const payload = {
        title:           form.title,
        author:          form.author,
        isbn:            form.isbn || undefined,
        category:        form.category_id || undefined,
        publisher:       form.publisher || undefined,
        edition:         form.edition || undefined,
        language:        form.language,
        totalCopies:     parseInt(form.total_copies) || 1,
        shelfLocation:   form.shelf_location || undefined,
        description:     form.description || undefined,
        coverUrl:        form.cover_url || undefined,
        condition:       form.condition,
        publicationYear: form.publication_year || undefined,
        pages:           form.pages ? parseInt(form.pages) : undefined,
        ebookUrl:        form.ebook_url || undefined,
      };
      if (modal.mode === 'add') {
        await adminAPI.createBook(payload);
        toast.success('Book added successfully');
      } else {
        await adminAPI.updateBook(modal.book.id, payload);
        toast.success('Book updated');
      }
      closeModal();
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to save book'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await adminAPI.deleteBook(id);
      toast.success('Book removed');
      setDeleteConfirm(null);
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Cannot delete book'); }
  };

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const conditionOptions = ['excellent','good','fair','poor','damaged'];
  const languageOptions  = ['English','Spanish','French','German','Arabic','Chinese','Hindi','Other'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Books Management</h1>
          <p className="text-sm text-gray-500">{total} books in collection</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Add Book
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search title, author, ISBN..." className="flex-1 min-w-48" />
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="input w-48">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filterAvail} onChange={e => setFilterAvail(e.target.value)} className="input w-44">
          <option value="">All Books</option>
          <option value="true">Available Only</option>
        </select>
        <button onClick={load} className="btn-ghost p-2.5"><RefreshCw size={16} /></button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Book ID</th>
                  <th>Title / Author</th>
                  <th>Category</th>
                  <th>ISBN</th>
                  <th>Copies</th>
                  <th>Shelf</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.length === 0 && (
                  <tr><td colSpan={8} className="text-center py-12 text-gray-400">No books found</td></tr>
                )}
                {books.map(book => (
                  <tr key={book.id}>
                    <td>
                      <span className="font-mono text-xs bg-gray-200/50 px-2 py-1 rounded-lg text-blue-400">{book.book_id}</span>
                    </td>
                    <td>
                      <div className="font-medium text-gray-900 text-sm max-w-[200px] truncate" title={book.title}>{book.title}</div>
                      <div className="text-xs text-gray-400 truncate">{book.author}</div>
                    </td>
                    <td>
                      {book.category_name ? (
                        <span className="badge text-xs" style={{ backgroundColor: (book.category_color || '#64748b') + '22', color: book.category_color || '#94a3b8', border: `1px solid ${(book.category_color || '#64748b')}44` }}>
                          {book.category_name}
                        </span>
                      ) : <span className="text-gray-500 text-xs">—</span>}
                    </td>
                    <td className="font-mono text-xs text-gray-500">{book.isbn || '—'}</td>
                    <td>
                      <div className="text-sm font-medium text-gray-900">{book.available_copies}<span className="text-gray-400">/{book.total_copies}</span></div>
                    </td>
                    <td className="text-xs text-gray-500">{book.shelf_location || '—'}</td>
                    <td>
                      <span className={`badge text-xs ${book.available_copies > 0 ? 'badge-green' : 'badge-red'}`}>
                        {book.available_copies > 0 ? 'Available' : 'Out'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        {book.qr_code && (
                          <button onClick={() => setQrModal(book)} className="btn-ghost p-1.5 text-gray-400 hover:text-cyan-400" title="View QR">
                            <QrCode size={14} />
                          </button>
                        )}
                        <button onClick={() => openEdit(book)} className="btn-ghost p-1.5 text-gray-400 hover:text-blue-600">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => setDeleteConfirm(book)} className="btn-ghost p-1.5 text-gray-400 hover:text-rose-600">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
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

      {/* Add/Edit Modal */}
      <Modal open={modal.open} onClose={closeModal} title={modal.mode === 'add' ? 'Add New Book' : 'Edit Book'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Title *</label>
            <input className="input" value={form.title} onChange={e => setF('title', e.target.value)} placeholder="Book title" />
          </div>
          <div>
            <label className="label">Author *</label>
            <input className="input" value={form.author} onChange={e => setF('author', e.target.value)} placeholder="Author name" />
          </div>
          <div>
            <label className="label">ISBN</label>
            <input className="input" value={form.isbn} onChange={e => setF('isbn', e.target.value)} placeholder="978-..." />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={form.category_id} onChange={e => setF('category_id', e.target.value)}>
              <option value="">Select category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Publisher</label>
            <input className="input" value={form.publisher} onChange={e => setF('publisher', e.target.value)} placeholder="Publisher name" />
          </div>
          <div>
            <label className="label">Edition</label>
            <input className="input" value={form.edition} onChange={e => setF('edition', e.target.value)} placeholder="e.g., 3rd" />
          </div>
          <div>
            <label className="label">Language</label>
            <select className="input" value={form.language} onChange={e => setF('language', e.target.value)}>
              {languageOptions.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Total Copies</label>
            <input type="number" min="1" className="input" value={form.total_copies} onChange={e => setF('total_copies', parseInt(e.target.value) || 1)} />
          </div>
          <div>
            <label className="label">Shelf Location</label>
            <input className="input" value={form.shelf_location} onChange={e => setF('shelf_location', e.target.value)} placeholder="e.g., A-101" />
          </div>
          <div>
            <label className="label">Publication Year</label>
            <input className="input" value={form.publication_year} onChange={e => setF('publication_year', e.target.value)} placeholder="2024" maxLength={4} />
          </div>
          <div>
            <label className="label">Pages</label>
            <input type="number" className="input" value={form.pages} onChange={e => setF('pages', e.target.value)} placeholder="Number of pages" />
          </div>
          <div>
            <label className="label">Condition</label>
            <select className="input" value={form.condition} onChange={e => setF('condition', e.target.value)}>
              {conditionOptions.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Cover Image URL</label>
            <input className="input" value={form.cover_url} onChange={e => setF('cover_url', e.target.value)} placeholder="https://..." />
          </div>
          <div className="sm:col-span-2">
            <label className="label">E-Book PDF URL</label>
            <input className="input" value={form.ebook_url} onChange={e => setF('ebook_url', e.target.value)} placeholder="https://example.com/book.pdf" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Description</label>
            <textarea rows={3} className="input resize-none" value={form.description} onChange={e => setF('description', e.target.value)} placeholder="Brief book description..." />
          </div>
        </div>
        <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-gray-200">
          <button onClick={closeModal} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</> : (modal.mode === 'add' ? 'Add Book' : 'Save Changes')}
          </button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Remove Book" size="sm">
        <p className="text-gray-700 mb-1">Remove <span className="font-semibold text-gray-900">"{deleteConfirm?.title}"</span> from the system?</p>
        <p className="text-sm text-gray-400 mb-6">Books with active issues cannot be deleted.</p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
          <button onClick={() => handleDelete(deleteConfirm.id)} className="btn-danger">Remove Book</button>
        </div>
      </Modal>

      {/* QR Code Modal */}
      <Modal open={!!qrModal} onClose={() => setQrModal(null)} title="Book QR Code" size="sm">
        {qrModal && (
          <div className="flex flex-col items-center gap-4">
            <img src={qrModal.qr_code} alt="QR Code" className="w-48 h-48 rounded-xl" />
            <div className="text-center">
              <div className="text-gray-900 font-semibold">{qrModal.title}</div>
              <div className="text-gray-500 text-sm font-mono">{qrModal.book_id}</div>
            </div>
            <a href={qrModal.qr_code} download={`qr-${qrModal.book_id}.png`} className="btn-cyan">
              Download QR Code
            </a>
          </div>
        )}
      </Modal>
    </div>
  );
}
