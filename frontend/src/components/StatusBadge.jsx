import { STATUS_META, PRIORITY_META } from '../lib/taskConstants'

export function StatusBadge({ status }) {
  const m = STATUS_META[status] ?? STATUS_META.NOT_STARTED
  return (
    <span className={`inline-flex items-center text-xs font-medium border px-2 py-0.5 rounded-full ${m.bg} ${m.text} ${m.border}`}>
      {m.label}
    </span>
  )
}

export function PriorityDot({ priority }) {
  const m = PRIORITY_META[priority] ?? PRIORITY_META.MEDIUM
  return (
    <span title={m.label} className={`inline-block w-2.5 h-2.5 rounded-full flex-shrink-0 ${m.dot}`} />
  )
}

export function EnvBadge({ env }) {
  const colors = {
    QA:         'bg-purple-500/10 text-purple-400 border-purple-500/20',
    UAT:        'bg-blue-500/10 text-blue-400 border-blue-500/20',
    PRODUCTION: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  }
  return (
    <span className={`inline-flex text-xs border px-1.5 py-0.5 rounded ${colors[env] ?? 'bg-gray-500/10 text-gray-400 border-gray-500/20'}`}>
      {env}
    </span>
  )
}
