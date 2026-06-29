export const STATUS_META = {
  NOT_STARTED: { label: 'Not Started', bg: 'bg-gray-500/10', text: 'text-gray-400', border: 'border-gray-500/20' },
  IN_PROGRESS:  { label: 'In Progress', bg: 'bg-blue-500/10',  text: 'text-blue-400',  border: 'border-blue-500/20' },
  BLOCKED:      { label: 'Blocked',     bg: 'bg-red-500/10',   text: 'text-red-400',   border: 'border-red-500/20' },
  COMPLETED:    { label: 'Completed',   bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20' },
  SKIPPED:      { label: 'Skipped',     bg: 'bg-gray-600/10',  text: 'text-gray-500',  border: 'border-gray-600/20' },
}

export const PRIORITY_META = {
  CRITICAL: { label: 'Critical', dot: 'bg-red-500',    border: 'border-l-red-500' },
  HIGH:     { label: 'High',     dot: 'bg-orange-500', border: 'border-l-orange-500' },
  MEDIUM:   { label: 'Medium',   dot: 'bg-yellow-500', border: 'border-l-yellow-500' },
  LOW:      { label: 'Low',      dot: 'bg-gray-500',   border: 'border-l-gray-500' },
}

export const ENVIRONMENTS = ['QA', 'UAT', 'PRODUCTION']
export const STATUSES = ['NOT_STARTED', 'IN_PROGRESS', 'BLOCKED', 'COMPLETED', 'SKIPPED']
export const PRIORITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

export function flattenTasks(tasks) {
  const result = []
  const visit = (t) => { result.push(t); t.subtasks?.forEach(visit) }
  tasks.forEach(visit)
  return result
}

export function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
