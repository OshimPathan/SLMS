import { useState, useEffect, useRef } from 'react';
import { Search, BookOpen, User, BookCheck, X, QrCode } from 'lucide-react';
import { staffAPI, adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

export default function StaffIssueBook() {
  const [userSearch, setUserSearch]     = useState('');
  const [userResults, setUserResults]   = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [bookSearch, setBookSearch]     = useState('');
  const [bookResults, setBookResults]   = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [notes, setNotes]               = useState('');
  const [loading, setLoading]           = useState(false);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [searchingBooks, setSearchingBooks] = useState(false);
  const [success, setSuccess]           = useState(null);
  const userTimer = useRef(null);
  const bookTimer = useRef(null);

  // Debounced user search
  useEffect(() => {
    if (userSearch.length < 2) { setUserResults([]); return; }
    clearTimeout(userTimer.current);
    setSearchingUsers(true);
    userTimer.current = setTimeout(async () => {
      try {
        const r = await staffAPI.searchUsers(userSearch);
        setUserResults(r.data.users);
      } catch {} finally { setSearchingUsers(false); }
    }, 300);
    return () => clearTimeout(userTimer.current);
  }, [userSearch]);

  // Debounced book search
  useEffect(() => {
    if (bookSearch.length < 2) { setBookResults([]); return; }
    clearTimeout(bookTimer.current);
    setSearchingBooks(true);
    bookTimer.current = setTimeout(async () => {
      try {
        const r = await adminAPI.getBooks({ search: bookSearch, available: 'true', limit: 10 });
        setBookResults(r.data.books);
      } catch {} finally { setSearchingBooks(false); }
    }, 300);
    return () => clearTimeout(bookTimer.current);
  }, [bookSearch]);

  const handleIssue = async () => {
    if (!selectedUser) { toast.error('Please select a borrower'); return; }
    if (!selectedBook) { toast.error('Please select a book'); return; }
    setLoading(true);
    try {
      const r = await staffAPI.issueBook({ book_id: selectedBook.id, user_id: selectedUser.id, notes });
      toast.success('Book issued successfully!');
      setSuccess(r.data);
      setSelectedBook(null); setSelectedUser(null);
      setBookSearch(''); setUserSearch(''); setNotes('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to issue book');
    } finally { setLoading(false); }
  };

  const reset = () => { setSuccess(null); setSelectedUser(null); setSelectedBook(null); setUserSearch(''); setBookSearch(''); setNotes(''); };

  if (success) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="card p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto">
            <BookCheck size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Book Issued Successfully!</h2>
          <div className="card bg-gray-50/60 p-4 text-left space-y-2">
            <div className="flex justify-between text-sm"><span className="text-gray-500">Issue No.</span><span className="font-mono text-blue-400">{success.issue?.issue_number}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Book</span><span className="text-gray-900 font-medium">{success.issue?.book_title}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Borrower</span><span className="text-gray-900">{success.issue?.borrower_name}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Due Date</span><span className="text-amber-400 font-medium">{new Date(success.issue?.due_date).toLocaleDateString()}</span></div>
          </div>
          <button onClick={reset} className="btn-primary w-full justify-center">Issue Another Book</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="page-title">Issue Book</h1>
        <p className="text-sm text-gray-500">Issue a book to a student or staff member</p>
      </div>

      {/* Step 1: Select Borrower */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><User size={18} className="text-blue-400" />Step 1: Select Borrower</h3>
        {selectedUser ? (
          <div className="flex items-center justify-between p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-white font-bold">
                {selectedUser.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div className="text-gray-900 font-medium">{selectedUser.name}</div>
                <div className="text-xs text-gray-500">{selectedUser.email} · {selectedUser.student_id || selectedUser.staff_id || selectedUser.role}</div>
              </div>
            </div>
            <button onClick={() => { setSelectedUser(null); setUserSearch(''); }} className="btn-ghost p-1.5"><X size={16} /></button>
          </div>
        ) : (
          <div className="relative">
            <Search size={16} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
            <input
              type="text" value={userSearch} onChange={e => setUserSearch(e.target.value)}
              placeholder="Search student/staff by name, email or ID..."
              className="input pl-9"
            />
            {searchingUsers && <div className="absolute right-3 top-3"><LoadingSpinner size="sm" /></div>}
            {userResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-gray-100 border border-gray-200 rounded-xl shadow-xl overflow-hidden">
                {userResults.map(u => (
                  <button key={u.id} onClick={() => { setSelectedUser(u); setUserSearch(''); setUserResults([]); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 transition-colors text-left">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{u.name}</div>
                      <div className="text-xs text-gray-500">{u.email} · {u.student_id || u.staff_id || u.role}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Step 2: Select Book */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><BookOpen size={18} className="text-cyan-400" />Step 2: Select Book</h3>
        {selectedBook ? (
          <div className="flex items-start justify-between p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center flex-shrink-0">
                <BookOpen size={20} className="text-cyan-400" />
              </div>
              <div>
                <div className="text-gray-900 font-medium">{selectedBook.title}</div>
                <div className="text-xs text-gray-500">{selectedBook.author}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-mono text-xs text-blue-400">{selectedBook.book_id}</span>
                  <span className="badge badge-green text-[10px]">{selectedBook.available_copies} copies</span>
                  {selectedBook.shelf_location && <span className="text-xs text-gray-400">📍 {selectedBook.shelf_location}</span>}
                </div>
              </div>
            </div>
            <button onClick={() => { setSelectedBook(null); setBookSearch(''); }} className="btn-ghost p-1.5"><X size={16} /></button>
          </div>
        ) : (
          <div className="relative">
            <Search size={16} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
            <input
              type="text" value={bookSearch} onChange={e => setBookSearch(e.target.value)}
              placeholder="Search available books by title, author, ISBN..."
              className="input pl-9"
            />
            {searchingBooks && <div className="absolute right-3 top-3"><LoadingSpinner size="sm" /></div>}
            {bookResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-gray-100 border border-gray-200 rounded-xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
                {bookResults.map(b => (
                  <button key={b.id} onClick={() => { setSelectedBook(b); setBookSearch(''); setBookResults([]); }}
                    className="w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-100 transition-colors text-left">
                    <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <BookOpen size={14} className="text-gray-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{b.title}</div>
                      <div className="text-xs text-gray-500">{b.author}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-[10px] text-blue-400">{b.book_id}</span>
                        <span className="text-[10px] text-emerald-400">{b.available_copies} avail.</span>
                        {b.shelf_location && <span className="text-[10px] text-gray-400">{b.shelf_location}</span>}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {bookSearch.length >= 2 && bookResults.length === 0 && !searchingBooks && (
              <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-gray-100 border border-gray-200 rounded-xl p-4 text-center text-sm text-gray-400">
                No available books found
              </div>
            )}
          </div>
        )}
      </div>

      {/* Notes */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-3">Notes (Optional)</h3>
        <textarea rows={2} className="input resize-none" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any notes about this issue..." />
      </div>

      {/* Summary & Issue button */}
      {selectedUser && selectedBook && (
        <div className="card p-6 bg-gradient-to-br from-blue-600/10 to-cyan-600/10 border-blue-500/30">
          <h3 className="font-semibold text-gray-900 mb-4">Issue Summary</h3>
          <div className="space-y-2 mb-6">
            <div className="flex justify-between text-sm"><span className="text-gray-500">Borrower</span><span className="text-gray-900 font-medium">{selectedUser.name}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Book</span><span className="text-gray-900 font-medium">{selectedBook.title}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Due Date</span><span className="text-amber-400 font-medium">14 days from today</span></div>
          </div>
          <button onClick={handleIssue} disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
            {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Issuing...</> : <><BookCheck size={18} /> Confirm Issue</>}
          </button>
        </div>
      )}

      {(!selectedUser || !selectedBook) && (
        <div className="text-center text-gray-500 text-sm py-4">
          Select a borrower and book above to issue
        </div>
      )}
    </div>
  );
}
