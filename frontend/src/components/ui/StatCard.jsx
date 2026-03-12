import { motion } from 'framer-motion';

const COLOR_MAP = {
  blue:   { bg: 'bg-blue-50',    icon: 'text-blue-600',    border: 'border-blue-100',   bar: 'from-blue-500 to-cyan-400' },
  cyan:   { bg: 'bg-cyan-50',    icon: 'text-cyan-600',    border: 'border-cyan-100',   bar: 'from-cyan-500 to-blue-400' },
  green:  { bg: 'bg-emerald-50', icon: 'text-emerald-600', border: 'border-emerald-100',bar: 'from-emerald-500 to-teal-400' },
  red:    { bg: 'bg-rose-50',    icon: 'text-rose-600',    border: 'border-rose-100',   bar: 'from-rose-500 to-pink-400' },
  yellow: { bg: 'bg-amber-50',   icon: 'text-amber-600',   border: 'border-amber-100',  bar: 'from-amber-500 to-orange-400' },
  purple: { bg: 'bg-purple-50',  icon: 'text-purple-600',  border: 'border-purple-100', bar: 'from-purple-500 to-violet-400' },
};

export default function StatCard({ icon: Icon, label, value, sub, color = 'blue', trend, onClick }) {
  const c = COLOR_MAP[color] || COLOR_MAP.blue;

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.015 }}
      onClick={onClick}
      className={`relative overflow-hidden card p-5 ${onClick ? 'cursor-pointer' : ''} hover:border-gray-300 transition-all duration-200 group`}
    >
      {/* Gradient top accent bar */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${c.bar} opacity-60 group-hover:opacity-100 transition-opacity duration-300`} />

      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">{label}</p>
          <p className="text-3xl font-bold text-gray-900 tabular-nums leading-none">{value ?? '—'}</p>
          {sub && <p className="text-xs text-gray-500 mt-1.5 truncate">{sub}</p>}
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
