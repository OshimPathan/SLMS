import { motion } from 'framer-motion';

const COLOR_MAP = {
  blue:   { bg: 'bg-blue-500/10',    icon: 'text-blue-400',    border: 'border-blue-500/20',   bar: 'from-blue-500 to-cyan-400' },
  cyan:   { bg: 'bg-cyan-500/10',    icon: 'text-cyan-400',    border: 'border-cyan-500/20',   bar: 'from-cyan-500 to-blue-400' },
  green:  { bg: 'bg-emerald-500/10', icon: 'text-emerald-400', border: 'border-emerald-500/20',bar: 'from-emerald-500 to-teal-400' },
  red:    { bg: 'bg-rose-500/10',    icon: 'text-rose-400',    border: 'border-rose-500/20',   bar: 'from-rose-500 to-pink-400' },
  yellow: { bg: 'bg-amber-500/10',   icon: 'text-amber-400',   border: 'border-amber-500/20',  bar: 'from-amber-500 to-orange-400' },
  purple: { bg: 'bg-purple-500/10',  icon: 'text-purple-400',  border: 'border-purple-500/20', bar: 'from-purple-500 to-violet-400' },
};

export default function StatCard({ icon: Icon, label, value, sub, color = 'blue', trend, onClick }) {
  const c = COLOR_MAP[color] || COLOR_MAP.blue;

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.015 }}
      onClick={onClick}
      className={`relative overflow-hidden card p-5 ${onClick ? 'cursor-pointer' : ''} hover:border-slate-600/60 transition-all duration-200 group`}
    >
      {/* Gradient top accent bar */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${c.bar} opacity-50 group-hover:opacity-90 transition-opacity duration-300`} />

      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">{label}</p>
          <p className="text-3xl font-bold text-white tabular-nums leading-none">{value ?? '—'}</p>
          {sub && <p className="text-xs text-slate-500 mt-1.5 truncate">{sub}</p>}
          {trend !== undefined && (
            <p className={`text-xs mt-1.5 font-medium ${trend >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)} this month
            </p>
          )}
        </div>
        <div className={`p-2.5 rounded-xl ${c.bg} border ${c.border} ml-4 flex-shrink-0 group-hover:scale-105 transition-transform duration-200`}>
          <Icon size={22} className={c.icon} />
        </div>
      </div>
    </motion.div>
  );
}
