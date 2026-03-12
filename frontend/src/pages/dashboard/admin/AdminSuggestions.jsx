import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquarePlus, ThumbsUp, CheckCircle, XCircle,
  ShoppingCart, Clock, Search, Filter, X, BookOpen,
  AlertCircle, ChevronDown, Plus, Eye, ArrowUpDown,
} from 'lucide-react';
import { adminAPI } from '../../../lib/api';
import toast from 'react-hot-toast';

const STATUS_BADGES = {
  pending:   { label: 'Pending',   class: 'badge-yellow', icon: Clock },
  approved:  { label: 'Approved',  class: 'badge-blue',   icon: CheckCircle },
  purchased: { label: 'Purchased', class: 'badge-green',  icon: ShoppingCart },
  rejected:  { label: 'Rejected',  class: 'badge-red',    icon: XCircle },
};

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'purchased', label: 'Purchased' },
  { value: 'rejected', label: 'Rejected' },
];

export default function AdminSuggestions() {
  const [suggestions, setSuggestions] = useState([]);
  const [statusCounts, setStatusCounts] = useState({});
  const [loading, setLoading]         = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy]           = useState('recent');
  const [selected, setSelected]       = useState(null);    // detail modal
  const [fulfillModal, setFulfillModal] = useState(null);  // fulfill modal
  const [actionLoading, setActionLoading] = useState(false);
  const [statusNotes, setStatusNotes]   = useState('');
  const [fulfillForm, setFulfillForm] = useState({
    copies: 1, location: '', ebookUrl: '',
  });

  const fetchSuggestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort: sortBy };
      if (statusFilter) params.status = statusFilter;
      const res = await adminAPI.getSuggestions(params);
      setSuggestions(res.data.suggestions || []);
      setStatusCounts(res.data.statusCounts || {});
    } catch (err) {
      toast.error('Failed to load suggestions');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, sortBy]);

  useEffect(() => { fetchSuggestions(); }, [fetchSuggestions]);

  const handleStatusUpdate = async (id, status) => {
    setActionLoading(true);
    try {
      await adminAPI.updateSuggestionStatus(id, { status, adminNotes: statusNotes });
      toast.success(`Suggestion ${status}`);
      setSelected(null);
      setStatusNotes('');
      fetchSuggestions();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFulfill = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const payload = { copies: Number(fulfillForm.copies) || 1 };
      if (fulfillForm.location) payload.location = fulfillForm.location;
      if (fulfillForm.ebookUrl) payload.ebookUrl = fulfillForm.ebookUrl;
      await adminAPI.fulfillSuggestion(fulfillModal.id || fulfillModal._id, payload);
      toast.success('Book created from suggestion! Users have been notified.');
      setFulfillModal(null);
      setFulfillForm({ copies: 1, location: '', ebookUrl: '' });
      fetchSuggestions();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to fulfill suggestion');
    } finally {
      setActionLoading(false);
    }
  };

  const totalSuggestions = Object.values(statusCounts).reduce((a, b) => a + b, 0);

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Suggestions</h1>
          <p className="page-subtitle">Review and manage user book suggestions</p>
        </div>
      </div>

      {/* Status summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Pending',   count: statusCounts.pending   || 0, color: 'yellow' },
          { label: 'Approved',  count: statusCounts.approved  || 0, color: 'blue'   },
          { label: 'Purchased', count: statusCounts.purchased || 0, color: 'emerald' },
          { label: 'Rejected',  count: statusCounts.rejected  || 0, color: 'rose'   },
        ].map(s => (
          <button
            key={s.label}
            onClick={() => setStatusFilter(s.label.toLowerCase() === statusFilter ? '' : s.label.toLowerCase())}
            className={`card p-3 text-center transition-all ${
              statusFilter === s.label.toLowerCase() ? `ring-1 ring-${s.color}-500/50` : ''
            }`}
          >
            <div className={`text-2xl font-bold text-${s.color}-400`}>{s.count}</div>
            <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-gray-400" />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input-sm w-36">
            {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <ArrowUpDown size={14} className="text-gray-400" />
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input-sm w-36">
            <option value="recent">Most Recent</option>
            <option value="upvotes">Most Upvotes</option>
            <option value="priority">Priority</option>
          </select>
        </div>
        <span className="text-xs text-gray-500 ml-auto">{totalSuggestions} total</span>
      </div>

      {/* Suggestions table / list */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : suggestions.length === 0 ? (
        <div className="text-center py-16">
          <MessageSquarePlus size={40} className="mx-auto text-gray-400 mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No suggestions found</h3>
          <p className="text-gray-500">
            {statusFilter ? 'Try a different filter' : 'No users have submitted suggestions yet'}
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Suggested By</th>
                  <th>Priority</th>
                  <th>Upvotes</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {suggestions.map((sug, i) => {
                  const statusInfo = STATUS_BADGES[sug.status] || STATUS_BADGES.pending;
                  const StatusIcon = statusInfo.icon;
                  return (
                    <motion.tr
                      key={sug.id || sug._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                    >
                      <td>
                        <div>
                          <p className="font-medium text-gray-900 text-sm truncate max-w-[220px]">{sug.title}</p>
                          {sug.author && <p className="text-xs text-gray-400">{sug.author}</p>}
                        </div>
                      </td>
                      <td>
                        <span className="text-sm text-gray-500">{sug.user?.name || 'Unknown'}</span>
                      </td>
                      <td>
                        <span className={`badge text-[10px] ${
                          sug.priority === 'high' ? 'badge-red' : sug.priority === 'low' ? 'badge-gray' : 'badge-yellow'
                        }`}>
                          {sug.priority || 'medium'}
                        </span>
                      </td>
                      <td>
                        <span className="flex items-center gap-1 text-sm text-gray-500">
                          <ThumbsUp size={12} /> {sug.upvoteCount || 0}
                        </span>
                      </td>
                      <td>
                        <span className={`${statusInfo.class} text-[10px]`}>
                          <StatusIcon size={10} /> {statusInfo.label}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => { setSelected(sug); setStatusNotes(sug.adminNotes || ''); }}
                            className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-400 hover:text-gray-900"
                            title="View & Review">
                            <Eye size={14} />
                          </button>
                          {(sug.status === 'approved') && (
                            <button onClick={() => setFulfillModal(sug)}
                              className="p-1.5 hover:bg-emerald-600/20 rounded-lg text-emerald-500 hover:text-emerald-600"
                              title="Fulfill — add book to library">
                              <ShoppingCart size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail / Review Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="modal-overlay" onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="modal-box max-w-lg" onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Suggestion Details</h2>
                <button onClick={() => setSelected(null)} className="p-1 hover:bg-gray-200 rounded-lg">
                  <X size={18} className="text-gray-500" />
                </button>
              </div>

              <div className="space-y-3 mb-5">
                <div>
                  <span className="label">Title</span>
                  <p className="text-gray-900 font-medium">{selected.title}</p>
                </div>
                {selected.author && (
                  <div>
                    <span className="label">Author</span>
                    <p className="text-gray-700">{selected.author}</p>
                  </div>
                )}
                {selected.isbn && (
                  <div>
                    <span className="label">ISBN</span>
                    <p className="text-gray-700">{selected.isbn}</p>
                  </div>
                )}
                {selected.category && (
                  <div>
                    <span className="label">Category</span>
                    <p className="text-gray-700">{selected.category}</p>
                  </div>
                )}
                {selected.reason && (
                  <div>
                    <span className="label">Reason</span>
                    <p className="text-gray-500 text-sm">{selected.reason}</p>
                  </div>
                )}
                <div className="flex gap-4 text-xs text-gray-400">
                  <span>Suggested by: {selected.user?.name}</span>
                  <span>{new Date(selected.createdAt).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><ThumbsUp size={10} /> {selected.upvoteCount || 0}</span>
                </div>
              </div>

              {/* Admin notes */}
              <div className="mb-4">
                <label className="label">Admin Notes</label>
                <textarea
                  value={statusNotes}
                  onChange={e => setStatusNotes(e.target.value)}
                  placeholder="Add notes about this suggestion..."
                  className="input min-h-[60px] resize-none" rows={2}
                />
              </div>

              {/* Action buttons */}
              {selected.status === 'pending' && (
                <div className="flex gap-2">
                  <button onClick={() => handleStatusUpdate(selected.id || selected._id, 'approved')}
                    disabled={actionLoading}
                    className="btn-primary flex-1 justify-center">
                    <CheckCircle size={15} /> Approve
                  </button>
                  <button onClick={() => handleStatusUpdate(selected.id || selected._id, 'rejected')}
                    disabled={actionLoading}
                    className="flex-1 px-4 py-2 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 text-sm font-medium transition-all flex items-center justify-center gap-2">
                    <XCircle size={15} /> Reject
                  </button>
                </div>
              )}
              {selected.status === 'approved' && (
                <div className="flex gap-2">
                  <button onClick={() => { setSelected(null); setFulfillModal(selected); }}
                    className="btn-primary flex-1 justify-center">
                    <ShoppingCart size={15} /> Fulfill — Add Book
                  </button>
                </div>
              )}
              {(selected.status === 'purchased' || selected.status === 'rejected') && (
                <div className="text-center text-sm text-gray-400 py-2">
                  This suggestion has been {selected.status}.
                  {selected.fulfilledBook && (
                    <span className="text-emerald-400 block mt-1">
                      Added as: {selected.fulfilledBook.title} ({selected.fulfilledBook.bookId})
                    </span>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fulfill Modal */}
      <AnimatePresence>
        {fulfillModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="modal-overlay" onClick={() => setFulfillModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="modal-box max-w-md" onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Fulfill Suggestion</h2>
                <button onClick={() => setFulfillModal(null)} className="p-1 hover:bg-gray-200 rounded-lg">
                  <X size={18} className="text-gray-500" />
                </button>
              </div>

              <div className="p-3 rounded-lg bg-gray-100 mb-4">
                <p className="text-gray-900 font-medium">{fulfillModal.title}</p>
                {fulfillModal.author && <p className="text-sm text-gray-500">{fulfillModal.author}</p>}
              </div>

              <p className="text-sm text-gray-500 mb-4">
                This will create a new book in the library from this suggestion and notify the user who requested it.
              </p>

              <form onSubmit={handleFulfill} className="space-y-3">
                <div>
                  <label className="label">Number of Copies</label>
                  <input type="number" min={1} value={fulfillForm.copies}
                    onChange={e => setFulfillForm(f => ({ ...f, copies: e.target.value }))}
                    className="input" />
                </div>
                <div>
                  <label className="label">Location / Shelf</label>
                  <input type="text" value={fulfillForm.location}
                    onChange={e => setFulfillForm(f => ({ ...f, location: e.target.value }))}
                    placeholder="e.g. Shelf A-3, Row 2" className="input" />
                </div>
                <div>
                  <label className="label">E-Book URL (optional)</label>
                  <input type="url" value={fulfillForm.ebookUrl}
                    onChange={e => setFulfillForm(f => ({ ...f, ebookUrl: e.target.value }))}
                    placeholder="https://example.com/book.pdf" className="input" />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setFulfillModal(null)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={actionLoading} className="btn-primary flex-1 justify-center">
                    {actionLoading ? (
                      <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Creating...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Plus size={15} /> Create Book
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
