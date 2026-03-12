import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, BookOpen, Filter, X, ChevronLeft, ChevronRight, ArrowLeft, ArrowRight,
  Download, Clock, CheckCircle, MapPin, Tag, Calendar, FileText, Eye, Library,
} from 'lucide-react';
import { booksAPI } from '../lib/api';
import SmartLibLogo from '../components/ui/SmartLibLogo';
import { useAuth } from '../context/AuthContext';

export default function PublicBooks() {
  const { user } = useAuth();
  const [books, setBooks]           = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [availableOnly, setAvailableOnly]       = useState(false);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]           = useState(0);
  const [selectedBook, setSelectedBook] = useState(null);
  const [bookDetail, setBookDetail]     = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [scrolled, setScrolled]    = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (search) params.search = search;
      if (selectedCategory) params.category = selectedCategory;
      if (availableOnly) params.available = 'true';
      
      const res = await booksAPI.search(params);
      setBooks(res.data.books || []);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error('Failed to load books:', err);
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedCategory, availableOnly]);

  const fetchCategories = async () => {
    try {
      const res = await booksAPI.categories();
      setCategories(res.data.categories || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  useEffect(() => { fetchCategories(); }, []);
  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBooks();
  };

  const openBookDetail = async (book) => {
    setSelectedBook(book);
    setDetailLoading(true);
    try {
      const bookId = book.id || book._id;
      const res = await booksAPI.availability(bookId);
      setBookDetail(res.data);
    } catch {
      setBookDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'staff') return '/staff/dashboard';
    return '/student/dashboard';
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-2xl border-b border-gray-200 shadow-sm'
          : 'bg-white/80 backdrop-blur-xl border-b border-gray-100'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5">
              <SmartLibLogo size={30} />
              <div className="flex flex-col">
                <span className="text-[15px] font-bold text-gray-900 tracking-tight leading-none">SmartLib</span>
                <span className="text-[9px] text-gray-400 uppercase tracking-[0.2em] mt-0.5 font-medium">Library System</span>
              </div>
            </Link>
            <div className="flex items-center gap-3">
              <Link to="/" className="text-[13px] font-medium text-gray-500 hover:text-gray-900 px-3 py-2 transition-colors rounded-lg hover:bg-gray-100">
                <span className="flex items-center gap-1.5"><ArrowLeft size={13} /> Home</span>
              </Link>
              {user ? (
                <Link to={getDashboardLink()} className="btn-primary text-[13px] h-9 px-5 rounded-xl">
                  Dashboard <ArrowRight size={13} />
                </Link>
              ) : (
                <Link to="/login" className="btn-primary text-[13px] h-9 px-5 rounded-xl">Sign In</Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        {/* Title area */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
              <Library size={19} className="text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">Browse Library Books</h1>
              <p className="text-sm text-gray-500 mt-0.5">Search our catalog of <span className="text-gray-900 font-medium">{total.toLocaleString()}</span> books. View availability and download e-books.</p>
            </div>
          </div>
        </motion.div>

        {/* Search & Filters */}
        <div className="card p-4 mb-6">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text" value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search by title, author, ISBN, or tags..."
                className="input pl-10"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={e => { setSelectedCategory(e.target.value); setPage(1); }}
              className="input w-full sm:w-48"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id || cat._id} value={cat.id || cat._id}>{cat.name}</option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer px-3 py-2 bg-white border border-gray-200 rounded-xl whitespace-nowrap">
              <input type="checkbox" checked={availableOnly} onChange={e => { setAvailableOnly(e.target.checked); setPage(1); }}
                className="rounded border-gray-300 bg-white text-blue-500 focus:ring-blue-500/30" />
              Available only
            </label>
          </form>
        </div>

        {/* Books Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
            <p className="text-gray-400 text-sm mt-4">Loading catalog...</p>
          </div>
        ) : books.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={48} className="empty-state-icon" />
            <h3 className="empty-state-title">No books found</h3>
            <p className="empty-state-desc">Try different search terms or clear filters.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {books.map((book, i) => {
                const available = (book.available_copies ?? book.availableCopies) > 0;
                const hasEbook  = book.has_ebook || book.hasEbook;
                return (
                  <motion.div
                    key={book.id || book._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="card-hover p-5 flex flex-col cursor-pointer group"
                    onClick={() => openBookDetail(book)}
                  >
                    {/* Cover placeholder */}
                    <div className="aspect-[3/4] w-full rounded-xl bg-gradient-to-br from-gray-100 via-gray-150 to-gray-200 border border-gray-200 mb-4 flex items-center justify-center overflow-hidden group-hover:border-gray-300 transition-colors">
                      {book.cover_url || book.coverUrl ? (
                        <img src={book.cover_url || book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <BookOpen size={28} className="text-gray-400" />
                          <span className="text-[9px] text-gray-400 uppercase font-medium tracking-wider">No Cover</span>
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-1">{book.title}</h3>
                    <p className="text-xs text-gray-500 mb-2">{book.author}</p>

                    <div className="mt-auto flex items-center justify-between">
                      <span className={`badge text-[10px] ${available ? 'badge-green' : 'badge-red'}`}>
                        {available ? 'Available' : 'Unavailable'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {hasEbook && (
                          <span className="badge badge-cyan text-[10px]">
                            <Download size={10} /> PDF
                          </span>
                        )}
                      </div>
                    </div>

                    {book.category && (
                      <div className="mt-2">
                        <span className="text-[10px] text-gray-500 flex items-center gap-1">
                          <Tag size={10} /> {book.category?.name || 'Uncategorized'}
                        </span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-10 pt-6 border-t border-gray-200">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
                  className="btn-secondary btn-sm"><ChevronLeft size={14} /> Previous</button>
                <span className="text-sm text-gray-500">
                  Page <span className="text-gray-900 font-medium">{page}</span> of <span className="text-gray-900 font-medium">{totalPages}</span>
                </span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
                  className="btn-secondary btn-sm">Next <ChevronRight size={14} /></button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Book Detail Modal */}
      <AnimatePresence>
        {selectedBook && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="modal-overlay" onClick={() => setSelectedBook(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="modal-box max-w-2xl" onClick={e => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">{selectedBook.title}</h2>
                <button onClick={() => setSelectedBook(null)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <X size={18} className="text-gray-400" />
                </button>
              </div>

              {detailLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                </div>
              ) : bookDetail ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-400 text-xs uppercase tracking-wide">Author</span>
                      <p className="text-gray-900 font-medium">{bookDetail.book.author}</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs uppercase tracking-wide">ISBN</span>
                      <p className="text-gray-900 font-medium">{bookDetail.book.isbn || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs uppercase tracking-wide">Publisher</span>
                      <p className="text-gray-900 font-medium">{bookDetail.book.publisher || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs uppercase tracking-wide">Edition</span>
                      <p className="text-gray-900 font-medium">{bookDetail.book.edition || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs uppercase tracking-wide">Language</span>
                      <p className="text-gray-900 font-medium">{bookDetail.book.language}</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs uppercase tracking-wide">Pages</span>
                      <p className="text-gray-900 font-medium">{bookDetail.book.pages || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs uppercase tracking-wide">Shelf Location</span>
                      <p className="text-gray-900 font-medium flex items-center gap-1">
                        <MapPin size={12} /> {bookDetail.book.shelfLocation || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs uppercase tracking-wide">Year</span>
                      <p className="text-gray-900 font-medium">{bookDetail.book.publicationYear || 'N/A'}</p>
                    </div>
                  </div>

                  {bookDetail.book.description && (
                    <div>
                      <span className="text-gray-500 text-xs uppercase tracking-wide">Description</span>
                      <p className="text-gray-600 text-sm mt-1">{bookDetail.book.description}</p>
                    </div>
                  )}

                  {bookDetail.book.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {bookDetail.book.tags.map(tag => (
                        <span key={tag} className="badge badge-gray text-[10px]">{tag}</span>
                      ))}
                    </div>
                  )}

                  {/* Availability */}
                  <div className="card p-4 bg-gray-50">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Eye size={14} /> Availability Status
                    </h4>
                    <div className="flex items-center gap-4">
                      <div className={`flex items-center gap-2 text-sm font-medium ${bookDetail.availability.available ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {bookDetail.availability.available ? <CheckCircle size={16} /> : <Clock size={16} />}
                        {bookDetail.availability.available ? 'Available' : 'Currently Unavailable'}
                      </div>
                      <span className="text-xs text-gray-500">
                        {bookDetail.availability.availableCopies} of {bookDetail.availability.totalCopies} copies
                      </span>
                    </div>
                    {!bookDetail.availability.available && bookDetail.availability.expectedAvailableDate && (
                      <p className="text-xs text-amber-400 mt-2 flex items-center gap-1.5">
                        <Calendar size={12} />
                        Expected available: {new Date(bookDetail.availability.expectedAvailableDate).toLocaleDateString('en-US', {
                          weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
                        })}
                      </p>
                    )}
                  </div>

                  {/* E-Book Download */}
                  {bookDetail.book.hasEbook && bookDetail.book.ebookUrl && (
                    <a
                      href={bookDetail.book.ebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-cyan w-full justify-center py-3"
                    >
                      <Download size={18} /> Download E-Book (PDF)
                    </a>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3">
                    {user ? (
                      <Link to={`/student/books`} className="btn-primary flex-1 justify-center">
                        <BookOpen size={16} /> Go to Dashboard to Issue
                      </Link>
                    ) : (
                      <Link to="/login" className="btn-primary flex-1 justify-center">
                        Sign In to Issue This Book
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-gray-400 text-center py-8">Failed to load book details.</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
