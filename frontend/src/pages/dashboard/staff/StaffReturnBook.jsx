import { useState, useEffect, useRef } from 'react';
import { Search, ArrowLeftRight, CheckCircle, AlertTriangle } from 'lucide-react';
import { staffAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

export default function StaffReturnBook() {
  const [searchQuery, setSearchQuery]   = useState('');
  const [issues, setIssues]             = useState([]);
  const [selected, setSelected]         = useState(null);
  const [condition, setCondition]       = useState('good');
  const [notes, setNotes]               = useState('');
  const [loading, setLoading]           = useState(false);
  const [searching, setSearching]       = useState(false);
  const [result, setResult]             = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    if (searchQuery.length < 2) { setIssues([]); return; }
    clearTimeout(timer.current);
    setSearching(true);
    timer.current = setTimeout(async () => {
      try {
        const r = await staffAPI.getActiveIssues({ search: searchQuery });
        setIssues(r.data.issues);
      } catch {} finally { setSearching(false); }
    }, 300);
    return () => clearTimeout(timer.current);
  }, [searchQuery]);

  const handleReturn = async () => {
    if (!selected) { toast.error('Select an issue first'); return; }
    setLoading(true);
    try {
      const r = await staffAPI.returnBook({ issue_id: selected.id, book_condition: condition, notes });
      toast.success('Book returned!');
      setResult(r.data);
      setSelected(null); setSearchQuery(''); setIssues([]); setNotes('');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setLoading(false); }
  };

  const reset = () => { setResult(null); setCondition('good'); };

  if (result) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="card p-8 text-center space-y-4">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${result.days_overdue > 0 ? 'bg-amber-500/20' : 'bg-emerald-500/20'}`}>
            {result.days_overdue > 0 ? <AlertTriangle size={32} className="text-amber-400" /> : <CheckCircle size={32} className="text-emerald-400" />}
          </div>
          <h2 className="text-xl font-bold text-white">Book Returned {result.days_overdue > 0 ? '(Overdue)' : 'Successfully!'}</h2>
          <div className="card bg-slate-900/60 p-4 text-left space-y-2">
            <div className="flex justify-between text-sm"><span className="text-slate-400">Return No.</span><span className="font-mono text-blue-400">{result.return_number}</span></div>
            <div className="flex justify-between text-sm"><span className="text-slate-400">Days Overdue</span><span className={result.days_overdue > 0 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>{result.days_overdue} days</span></div>
            <div className="flex justify-between text-sm"><span className="text-slate-400">Fine Amount</span>
              <span className={result.fine_amount > 0 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                {result.fine_amount > 0 ? `$${result.fine_amount.toFixed(2)}` : 'No fine'}
              </span>
            </div>
          </div>
          {result.fine_amount > 0 && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-sm text-amber-300">
              ⚠️ Fine of ${result.fine_amount.toFixed(2)} has been recorded. Collect payment from the student.
            </div>
          )}
          <button onClick={reset} className="btn-primary w-full justify-center">Process Another Return</button>
        </div>
      </div>
    );
  }

  const conditions = ['excellent','good','fair','poor','damaged'];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="page-title">Return Book</h1>
        <p className="text-sm text-slate-400">Process a book return and calculate fines</p>
      </div>

      {/* Search */}
      <div className="card p-6">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><Search size={18} className="text-blue-400" />Find Issue Record</h3>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-3 text-slate-500 pointer-events-none" />
          <input
            type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by student name, book title, or issue number..."
            className="input pl-9"
          />
          {searching && <div className="absolute right-3 top-3"><LoadingSpinner size="sm" /></div>}
        </div>

        {issues.length > 0 && (
          <div className="mt-3 border border-slate-700/50 rounded-xl overflow-hidden">
            {issues.map(issue => (
              <button key={issue.id} onClick={() => { setSelected(issue); setSearchQuery(''); setIssues([]); }}
                className={`w-full flex items-start gap-4 px-4 py-3 hover:bg-slate-700/40 transition-colors text-left border-b border-slate-700/30 last:border-0
                  ${selected?.id === issue.id ? 'bg-blue-500/10 border-blue-500/20' : ''}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-blue-400">{issue.issue_number}</span>
                    {issue.is_overdue && <span className="badge badge-red text-[10px]">Overdue {issue.days_overdue}d</span>}
                  </div>
                  <div className="text-sm font-medium text-white mt-0.5">{issue.book_title}</div>
                  <div className="text-xs text-slate-400">{issue.borrower_name} · Due: {new Date(issue.due_date).toLocaleDateString()}</div>
                </div>
              </button>
            ))}
          </div>
        )}
        {searchQuery.length >= 2 && issues.length === 0 && !searching && (
          <p className="text-slate-500 text-sm text-center mt-4">No active issues found</p>
        )}
      </div>

      {/* Selected issue */}
      {selected && (
        <>
          <div className="card p-6">
            <h3 className="font-semibold text-white mb-4">Selected Issue</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm"><span className="text-slate-400">Issue No.</span><span className="font-mono text-blue-400">{selected.issue_number}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-400">Book</span><span className="text-white font-medium">{selected.book_title}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-400">Borrower</span><span className="text-white">{selected.borrower_name}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-400">Issue Date</span><span className="text-slate-300">{new Date(selected.issue_date).toLocaleDateString()}</span></div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Due Date</span>
                <span className={selected.is_overdue ? 'text-rose-400 font-semibold' : 'text-slate-300'}>{new Date(selected.due_date).toLocaleDateString()}</span>
              </div>
              {selected.is_overdue && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Days Overdue</span>
                  <span className="text-rose-400 font-semibold">{selected.days_overdue} day(s)</span>
                </div>
              )}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-white mb-4">Return Details</h3>
            <div className="space-y-4">
              <div>
                <label className="label">Book Condition</label>
                <div className="flex gap-2 flex-wrap">
                  {conditions.map(c => (
                    <button key={c} onClick={() => setCondition(c)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all
                        ${condition === c ? 'bg-blue-600 text-white' : 'bg-slate-700/60 text-slate-400 hover:bg-slate-700'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Notes (Optional)</label>
                <textarea rows={2} className="input resize-none" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any notes about the return..." />
              </div>
            </div>
          </div>

          <button onClick={handleReturn} disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
            {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</> : <><ArrowLeftRight size={18} /> Confirm Return</>}
          </button>
        </>
      )}
    </div>
  );
}
