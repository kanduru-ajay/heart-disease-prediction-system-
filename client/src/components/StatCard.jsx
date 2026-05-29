import { motion } from 'framer-motion'

export default function StatCard({ title, value, subtitle, icon, color = 'primary' }) {
  const colors = {
    primary: 'from-primary-500 to-primary-700',
    teal: 'from-teal-500 to-teal-700',
    rose: 'from-rose-500 to-rose-700',
    amber: 'from-amber-500 to-amber-700',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card relative overflow-hidden"
    >
      <div className={`absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br ${colors[color]} opacity-10`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className={`rounded-xl bg-gradient-to-br ${colors[color]} p-3 text-white shadow-lg`}>
            {icon}
          </div>
        )}
      </div>
    </motion.div>
  )
}
