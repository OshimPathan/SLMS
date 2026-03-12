import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquarePlus, ThumbsUp, Send, X, Search, Filter,
  BookOpen, Clock, CheckCircle, XCircle, ShoppingCart,
  ChevronDown, AlertCircle,
} from 'lucide-react';
import { studentAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';

const STATUS_BADGES = {
  pending:   { label: 'Pending',   class: 'badge-yellow', icon: Clock },
  approved:  { label: 'Approved',  class: 'badge-blue',   icon: CheckCircle },
  purchased: { label: 'Purchased', class: 'badge-green',  icon: ShoppingCart },
  rejected:  { label: 'Rejected',  class: 'badge-red',    icon: XCircle },
};

export default function StudentSuggestions() {
  const { user } = useAuth();
  const [activeTab, setActiveTab]   = useState('community');
  const [suggestions, setSuggestions] = useState([]);
  const [mySuggestions, setMySuggestions] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState({
    title: '', author: '', isbn: '', publisher: '',
    reason: '', category: '', priority: 'medium',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchCommunity = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await studentAPI.getAllSuggestions(params);
      setSuggestions(res.data.suggestions || []);
    } catch (err) {
      toast.error('Failed to load suggestions');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  const fetchMine = useCallback(async () => {
    setLoading(true);
    try {
      const res = await studentAPI.getMySuggestions({});
      setMySuggestions(res.data.suggestions || []);
    } catch (err) {
      toast.error('Failed to load your suggestions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'community') fetchCommunity();
    else fetchMine();
  }, [activeTab, fetchCommunity, fetchMine]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Book title is required'); return; }
    setSubmitting(true);
    try {
      await studentAPI.createSuggestion(form);
      toast.success('Book suggestion submitted!');
      setShowForm(false);
      setForm({ title: '', author: '', isbn: '', publisher: '', reason: '', category: '', priority: 'medium' });
      fetchMine();
      fetchCommunity();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit suggestion');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (id) => {
    try {
      const res = await studentAPI.upvoteSuggestion(id);
      toast.success(res.data.message);
      fetchCommunity();
    } catch (err) {
      toast.error('Failed to upvote');
    }
  };

  const currentList = activeTab === 'community' ? suggestions : mySuggestions;

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Suggestions</h1>
          <p className="page-subtitle">Suggest books you need or vote for others' suggestions</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <MessageSquarePlus size={16} /> Suggest a Book
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-50 p-1 rounded-xl w-fit">
        {[
          { id: 'community', label: 'All Suggestions' },
          { id: 'mine', label: 'My Suggestions' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === tab.id ? 'bg-blue-600 text-gray-900' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Status filter (community tab) */}
      {activeTab === 'community' && (
        <div className="flex items-center gap-2 mb-4">
          <Filter size={14} className="text-gray-400" />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="input-sm w-40">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="purchased">Purchased</option>
          </select>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : currentList.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen size={40} className="mx-auto text-gray-400 mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No suggestions yet</h3>
          <p className="text-gray-500 mb-4">Be the first to suggest a book!</p>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <MessageSquarePlus size={16} /> Suggest a Book
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {currentList.map((sug, i) => {
            const statusInfo = STATUS_BADGES[sug.status] || STATUS_BADGES.pending;
            const StatusIcon = statusInfo.icon;
            const isUpvoted = sug.upvotes?.includes(user?.id);
            return (
              <motion.div
                key={sug.id || sug._id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="card p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 truncate">{sug.title}</h3>
                      <span className={`${statusInfo.class} text-[10px]`}>
                        <StatusIcon size={10} /> {statusInfo.label}
                      </span>
                    </div>
                    {sug.author && (
                      <p className="text-xs text-gray-400 mb-1">by {sug.author}</p>
                    )}
                    {sug.reason && (
                      <p className="text-sm text-gray-500 mt-1">{sug.reason}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      {sug.user?.name && <span>Suggested by {sug.user.name}</span>}
                      {sug.category && <span className="flex items-center gap-1"><BookOpen size={10} /> {sug.category}</span>}
                      <span>{new Date(sug.createdAt).toLocaleDateString()}</span>
                      {sug.priority && sug.priority !== 'medium' && (
                        <span className={`badge text-[10px] ${sug.priority === 'high' ? 'badge-red' : 'badge-gray'}`}>
                          {sug.priority}
                        </span>
                      )}
                    </div>
                    {sug.status === 'purchased' && sug.fulfilledBook && (
                      <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                        <CheckCircle size={12} /> Now available: {sug.fulfilledBook.title} ({sug.fulfilledBook.bookId})
                      </p>
                    )}
                    {sug.status === 'rejected' && sug.adminNotes && (
                      <p className="text-xs text-rose-400 mt-2 flex items-center gap-1">
                        <AlertCircle size={12} /> {sug.adminNotes}
                      </p>
                    )}
                  </div>

                  {activeTab === 'community' && (
                    <button
                      onClick={() => handleUpvote(sug.id || sug._id)}
                      className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
                        isUpvoted ? 'bg-blue-500/15 text-blue-400' : 'text-gray-400 hover:text-blue-600 hover:bg-gray-100'
                      }`}
                    >
                      <ThumbsUp size={16} className={isUpvoted ? 'fill-blue-400' : ''} />
                      <span className="text-xs font-semibold">{sug.upvoteCount || 0}</span>
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Suggestion Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="modal-overlay" onClick={() => setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="modal-box max-w-lg" onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-gray-900">Suggest a Book</h2>
                <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-200 rounded-lg">
                  <X size={18} className="text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="label">Book Title *</label>
                  <input type="text" value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Design Patterns" className="input" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Author</label>
                    <input type="text" value={form.author}
                      onChange={e => setForm(f => ({ ...f, author: e.target.value }))}
                      placeholder="Author name" className="input" />
                  </div>
                  <div>
                    <label className="label">ISBN</label>
                    <input type="text" value={form.isbn}
                      onChange={e => setForm(f => ({ ...f, isbn: e.target.value }))}
                      placeholder="ISBN number" className="input" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Category</label>
                    <input type="text" value={form.category}
                      onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                      placeholder="e.g. Computer Science" className="input" />
                  </div>
                  <div>
                    <label className="label">Priority</label>
                    <select value={form.priority}
                      onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                      className="input">
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Why do you need this book?</label>
                  <textarea value={form.reason}
                    onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                    placeholder="Explain why this book would be valuable for the library..."
                    className="input min-h-[80px] resize-none" rows={3} />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={submitting} className="btn-primary flex-1 justify-center">
                    {submitting ? (
                      <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Submitting...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Send size={15} /> Submit Suggestion
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
