import { BookOpen, MapPin, Hash, Copy } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BookCard({ book, actions, compact = false }) {
  const availabilityColor = book.available_copies > 0
    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
    : 'text-rose-400 bg-rose-500/10 border-rose-500/30';

  return (
    <motion.div whileHover={{ y: -2 }} className="card p-4 flex flex-col gap-3 h-full">
      {/* Cover / placeholder */}
      <div className="relative">
        {book.cover_url ? (
          <img src={book.cover_url} alt={book.title} className="w-full h-36 object-cover rounded-xl" />
        ) : (
          <div className="w-full h-36 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
            <BookOpen size={40} className="text-slate-500" />
          </div>
        )}
        <div className={`absolute top-2 right-2 badge border ${availabilityColor} text-[10px]`}>
          {book.available_copies > 0 ? `${book.available_copies} avail.` : 'Unavailable'}
        </div>
        {book.category_color && (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg text-[10px] font-bold text-white"
            style={{ backgroundColor: book.category_color + '99' }}>
            {book.category_name}
          </div>
        )}
      </div>

      <div className="flex-1 space-y-1.5">
        <h3 className="text-sm font-semibold text-white leading-snug line-clamp-2">{book.title}</h3>
        <p className="text-xs text-slate-400">{book.author}</p>
        {!compact && (
          <>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Hash size={11} />
              <span className="font-mono">{book.book_id}</span>
            </div>
            {book.shelf_location && (
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <MapPin size={11} />
                <span>{book.shelf_location}</span>
              </div>
            )}
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Copy size={11} />
              <span>{book.available_copies}/{book.total_copies} copies</span>
            </div>
          </>
        )}
      </div>

      {actions && <div className="flex gap-2 pt-2 border-t border-slate-700/40">{actions}</div>}
    </motion.div>
  );
}
