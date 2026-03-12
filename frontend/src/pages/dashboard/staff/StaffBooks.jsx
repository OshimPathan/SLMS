import { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import SearchBar from '../../../components/ui/SearchBar';
import Pagination from '../../../components/ui/Pagination';
import BookCard from '../../../components/ui/BookCard';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Modal from '../../../components/ui/Modal';
import { QrCode, BookOpen } from 'lucide-react';

export default function StaffBooks() {
  const [books, setBooks]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [qrModal, setQrModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getBooks({ search, category: filterCat, page, limit: 20 });
      setBooks(r.data.books); setTotal(r.data.total); setTotalPages(r.data.totalPages);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, [search, filterCat, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { adminAPI.getCategories().then(r => setCategories(r.data.categories)).catch(() => {}); }, []);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">Browse Books</h1><p className="text-sm text-gray-500">{total} books in collection</p></div>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search books..." className="flex-1 min-w-48" />
        <select value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }} className="input w-48">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {books.map(book => (
              <BookCard key={book.id} book={book}
                actions={
                  <>
                    <button onClick={() => setDetailModal(book)} className="btn-ghost btn-sm flex-1 justify-center"><BookOpen size={13} /></button>
                    {book.qr_code && <button onClick={() => setQrModal(book)} className="btn-ghost btn-sm flex-1 justify-center"><QrCode size={13} /></button>}
                  </>
                }
              />
            ))}
            {books.length === 0 && <div className="col-span-full text-gray-400 text-center py-16">No books found</div>}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <Modal open={!!detailModal} onClose={() => setDetailModal(null)} title="Book Details" size="md">
        {detailModal && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
              {[
                ['Title', detailModal.title], ['Author', detailModal.author],
                ['Book ID', detailModal.book_id], ['ISBN', detailModal.isbn || '—'],
                ['Category', detailModal.category_name || '—'], ['Publisher', detailModal.publisher || '—'],
                ['Edition', detailModal.edition || '—'], ['Language', detailModal.language || '—'],
                ['Total Copies', detailModal.total_copies], ['Available', detailModal.available_copies],
                ['Shelf', detailModal.shelf_location || '—'], ['Condition', detailModal.condition || '—'],
                ['Year', detailModal.publication_year || '—'], ['Pages', detailModal.pages || '—'],
              ].map(([k, v]) => (
                <div key={k}><span className="text-gray-400 text-xs">{k}</span><div className="text-gray-900 font-medium">{v}</div></div>
              ))}
            </div>
            {detailModal.description && (
              <div><span className="label">Description</span><p className="text-sm text-gray-700">{detailModal.description}</p></div>
            )}
          </div>
        )}
      </Modal>

      <Modal open={!!qrModal} onClose={() => setQrModal(null)} title="Book QR Code" size="sm">
        {qrModal && (
          <div className="flex flex-col items-center gap-4">
            <img src={qrModal.qr_code} alt="QR" className="w-48 h-48 rounded-xl" />
            <div className="text-center"><div className="text-gray-900 font-semibold">{qrModal.title}</div><div className="text-gray-500 text-sm font-mono">{qrModal.book_id}</div></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
