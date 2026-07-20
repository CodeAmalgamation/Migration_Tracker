import { useEffect } from 'react'
import { StatusBadge, PriorityDot, EnvBadge } from './StatusBadge'
import { PRIORITY_META, STATUS_META, formatDate } from '../lib/taskConstants'

function Section({ label, children }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">{label}</p>
      {children}
    </div>
  )
}

function EmptyValue() {
  return <span className="text-muted-foreground text-sm">—</span>
}

export default function TaskDetailPanel({ task, canEdit, onEdit, onClose }) {
  useEffect(() => {
    function handleKey(e) { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  if (!task) return null

  const priorityMeta = PRIORITY_META[task.priority]
  const statusMeta   = STATUS_META[task.status]

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40 backdrop-blur-[1px]"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-lg z-50 flex flex-col bg-card border-l border-border shadow-2xl animate-slide-in">

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-border flex-shrink-0">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground mb-1">Phase {task.phase} task</p>
            <h2 className="text-base font-semibold text-foreground leading-snug">{task.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 mt-0.5 text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-muted/40"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

          {/* Status + Priority row */}
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">Status</p>
              <StatusBadge status={task.status} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">Priority</p>
              <span className="inline-flex items-center gap-1.5 text-sm">
                <PriorityDot priority={task.priority} />
                <span className="text-foreground font-medium">{priorityMeta?.label}</span>
              </span>
            </div>
            {task.assignedTo && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">Assigned To</p>
                <span className="text-sm text-foreground">{task.assignedTo}</span>
              </div>
            )}
            {task.environments?.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">Environment</p>
                <div className="flex gap-1 flex-wrap">
                  {task.environments.map(e => <EnvBadge key={e} env={e} />)}
                </div>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-border" />

          {/* Description */}
          <Section label="Description">
            {task.description
              ? <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{task.description}</p>
              : <EmptyValue />}
          </Section>

          {/* Notes */}
          {task.notes && (
            <Section label="Notes">
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap border-l-2 border-primary/40 pl-3 italic">{task.notes}</p>
            </Section>
          )}

          {/* Command */}
          {task.command && (
            <Section label="Command">
              <pre className="text-xs bg-muted/30 border border-border rounded-lg px-3 py-2.5 text-muted-foreground overflow-x-auto whitespace-pre-wrap break-all">{task.command}</pre>
            </Section>
          )}

          {/* Expected Output */}
          {task.expectedOutput && (
            <Section label="Expected Output">
              <pre className="text-xs bg-muted/30 border border-border rounded-lg px-3 py-2.5 text-muted-foreground overflow-x-auto whitespace-pre-wrap break-all">{task.expectedOutput}</pre>
            </Section>
          )}

          {/* Rollback Action */}
          {task.rollbackAction && (
            <Section label="Rollback Action">
              <div className="flex items-start gap-2 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2.5">
                <svg className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-red-300 leading-relaxed whitespace-pre-wrap">{task.rollbackAction}</p>
              </div>
            </Section>
          )}

          {/* Dependencies */}
          {task.dependencies?.length > 0 && (
            <Section label={`Dependencies (${task.dependencies.length})`}>
              <div className="space-y-1.5">
                {task.dependencies.map(dep => (
                  <div key={dep.id} className="relative group/dep flex items-center justify-between gap-2 py-1 px-2 rounded bg-muted/20 border border-border cursor-default">
                    <span className="text-sm text-foreground truncate">{dep.title}</span>
                    <StatusBadge status={dep.status} />
                    <div className="pointer-events-none absolute bottom-full left-0 mb-2 z-50 w-max max-w-sm invisible group-hover/dep:visible opacity-0 group-hover/dep:opacity-100 transition-opacity duration-150 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 shadow-xl">
                      <p className="text-xs font-medium text-white leading-snug">{dep.title}</p>
                      <p className="text-xs text-gray-400 mt-1">Status: {dep.status.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                ))}
              </div>
              {task.hasDependencyWarning && (
                <div className="flex items-center gap-1.5 text-xs text-yellow-400 mt-2">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  One or more dependencies are not yet complete
                </div>
              )}
            </Section>
          )}

          {/* Subtasks */}
          {task.subtasks?.length > 0 && (
            <Section label={`Subtasks (${task.subtaskProgress?.completed ?? 0}/${task.subtasks.length} done)`}>
              <div className="space-y-1.5">
                {task.subtasks.map(sub => {
                  const sm = STATUS_META[sub.status]
                  const isDone = sub.status === 'COMPLETED' || sub.status === 'SKIPPED'
                  return (
                    <div key={sub.id} className="flex items-center justify-between gap-2 py-1.5 px-2 rounded bg-muted/20 border border-border">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`w-3.5 h-3.5 rounded-full flex-shrink-0 border-2 flex items-center justify-center ${isDone ? 'bg-green-500 border-green-500' : 'border-border'}`}>
                          {isDone && (
                            <svg className="w-2 h-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span className={`text-sm truncate ${isDone ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                          {sub.title}
                        </span>
                      </div>
                      <StatusBadge status={sub.status} />
                    </div>
                  )
                })}
              </div>
            </Section>
          )}

          {/* Dates */}
          <div className="border-t border-border pt-4 flex flex-wrap gap-6 text-xs text-muted-foreground">
            {task.startDate && (
              <span>Start: <span className="text-foreground">{formatDate(task.startDate)}</span></span>
            )}
            <span>Updated: <span className="text-foreground">{formatDate(task.lastUpdated)}</span></span>
          </div>
        </div>

        {/* Footer */}
        {canEdit && (
          <div className="flex-shrink-0 px-6 py-4 border-t border-border bg-card">
            <button
              onClick={() => { onClose(); onEdit(task) }}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-primary/10 text-primary border border-primary/20 rounded-lg hover:bg-primary/20 transition-colors text-sm font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Task
            </button>
          </div>
        )}
      </div>
    </>
  )
}
