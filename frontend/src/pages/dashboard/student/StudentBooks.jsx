import { useState, useEffect, useCallback } from 'react';
import { Bookmark, BookOpen, X } from 'lucide-react';
import { booksAPI, adminAPI, studentAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import SearchBar from '../../../components/ui/SearchBar';
import Pagination from '../../../components/ui/Pagination';
import BookCard from '../../../components/ui/BookCard';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Modal from '../../../components/ui/Modal';

export default function StudentBooks() {
  const [books, setBooks]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterAvail, setFilterAvail] = useState('');
  const [detailModal, setDetailModal] = useState(null);
  const [reserving, setReserving]     = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await booksAPI.search({ search, category: filterCat, available: filterAvail, page, limit: 24 });
      setBooks(r.data.books); setTotal(r.data.total); setTotalPages(r.data.totalPages);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, [search, filterCat, filterAvail, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { adminAPI.getCategories().then(r => setCategories(r.data.categories)).catch(() => {}); }, []);

  const handleReserve = async (book) => {
    setReserving(book.id);
    try {
      const r = await studentAPI.reserveBook({ book_id: book.id });
      toast.success(r.data.status === 'ready' ? 'Book is ready to collect!' : 'Added to waitlist!');
      setDetailModal(null); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Reservation failed'); }
    finally { setReserving(null); }
  };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">Browse Books</h1><p className="text-sm text-slate-400">{total} books in collection</p></div>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by title, author, ISBN..." className="flex-1 min-w-48" />
        <select value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }} className="input w-48">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filterAvail} onChange={e => { setFilterAvail(e.target.value); setPage(1); }} className="input w-44">
          <option value="">All Books</option>
          <option value="true">Available Now</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {books.map(book => (
              <BookCard key={book.id} book={book}
                actions={
                  <button onClick={() => setDetailModal(book)} className="btn-ghost btn-sm flex-1 justify-center text-xs">
                    Details
                  </button>
                }
              />
            ))}
            {books.length === 0 && <div className="col-span-full text-slate-500 text-center py-16">No books found</div>}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <Modal open={!!detailModal} onClose={() => setDetailModal(null)} title="Book Details" size="md">
        {detailModal && (
          <div className="space-y-4">
            <div className="flex gap-4">
              {detailModal.cover_url ? (
                <img src={detailModal.cover_url} alt={detailModal.title} className="w-24 h-32 object-cover rounded-xl flex-shrink-0" />
              ) : (
                <div className="w-24 h-32 bg-slate-700 rounded-xl flex items-center justify-center flex-shrink-0"><BookOpen size={28} className="text-slate-500" /></div>
              )}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-white text-lg leading-snug">{detailModal.title}</h3>
                <p className="text-slate-400 mt-1">{detailModal.author}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  {detailModal.category_name && (
                    <span className="badge text-xs" style={{ backgroundColor: (detailModal.category_color || '#64748b') + '22', color: detailModal.category_color || '#94a3b8' }}>
                      {detailModal.category_name}
                    </span>
                  )}
                  <span className={`badge ${detailModal.available_copies > 0 ? 'badge-green' : 'badge-red'}`}>
                    {detailModal.available_copies > 0 ? `${detailModal.available_copies} Available` : 'Unavailable'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
              {[
                ['Book ID', detailModal.book_id], ['ISBN', detailModal.isbn || '—'],
                ['Publisher', detailModal.publisher || '—'], ['Edition', detailModal.edition || '—'],
                ['Language', detailModal.language || '—'], ['Pages', detailModal.pages || '—'],
                ['Total Copies', detailModal.total_copies], ['Shelf', detailModal.shelf_location || '—'],
              ].map(([k, v]) => (
                <div key={k}><span className="text-slate-500 text-xs block">{k}</span><span className="text-slate-300">{v}</span></div>
              ))}
            </div>

            {detailModal.description && (
              <div><p className="text-sm text-slate-400 leading-relaxed">{detailModal.description}</p></div>
            )}

            <div className="pt-4 border-t border-slate-700/50">
              <button onClick={() => handleReserve(detailModal)} disabled={reserving === detailModal.id}
                className="btn-primary w-full justify-center">
                {reserving === detailModal.id ? 'Reserving...' : <><Bookmark size={16} />{detailModal.available_copies > 0 ? 'Reserve This Book' : 'Join Waitlist'}</>}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
