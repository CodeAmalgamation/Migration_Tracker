import { useState } from 'react'
import { StatusBadge, PriorityDot, EnvBadge } from './StatusBadge'
import { PRIORITY_META } from '../lib/taskConstants'

function GripIcon() {
  return (
    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 16 16">
      <circle cx="5" cy="4"  r="1.2" /><circle cx="11" cy="4"  r="1.2" />
      <circle cx="5" cy="8"  r="1.2" /><circle cx="11" cy="8"  r="1.2" />
      <circle cx="5" cy="12" r="1.2" /><circle cx="11" cy="12" r="1.2" />
    </svg>
  )
}

export default function TaskCard({ task, onEdit, onDelete, canEdit, canDelete, onAddSubtask, onViewDetail, dragHandleProps }) {
  const [showSubtasks, setShowSubtasks] = useState(false)
  const priorityBorder = PRIORITY_META[task.priority]?.border ?? 'border-l-gray-500'
  const isSkipped = task.status === 'SKIPPED'

  return (
    <div className={`bg-card border border-border border-l-4 ${priorityBorder} rounded-xl p-4 flex flex-col gap-3 hover:border-border/80 transition-colors`}>
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 min-w-0">
          {dragHandleProps && canEdit && (
            <button
              {...dragHandleProps}
              tabIndex={-1}
              className="mt-0.5 flex-shrink-0 cursor-grab active:cursor-grabbing text-muted-foreground/25 hover:text-muted-foreground/60 transition-colors"
            >
              <GripIcon />
            </button>
          )}
          <button
            onClick={() => onViewDetail?.(task)}
            className={`font-medium text-left leading-snug hover:text-primary transition-colors ${isSkipped ? 'line-through text-muted-foreground' : 'text-foreground'}`}
          >
            {task.title}
          </button>
        </div>
        <StatusBadge status={task.status} />
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>
      )}

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <PriorityDot priority={task.priority} />
        <span>{PRIORITY_META[task.priority]?.label}</span>
        {task.assignedTo && (
          <>
            <span className="text-border">·</span>
            <span>{task.assignedTo}</span>
          </>
        )}
        {task.environments?.length > 0 && (
          <div className="flex gap-1 ml-auto">
            {task.environments.map(e => <EnvBadge key={e} env={e} />)}
          </div>
        )}
      </div>

      {/* Phase 2: command preview */}
      {task.command && (
        <pre className="text-xs bg-muted/30 border border-border rounded px-2 py-1.5 text-muted-foreground overflow-x-auto">
          {task.command}
        </pre>
      )}

      {/* Dependency warning */}
      {task.hasDependencyWarning && (
        <div className="relative group/warn flex items-center gap-1.5 text-xs text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded px-2 py-1 cursor-default">
          <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          Has incomplete dependencies
          <div className="pointer-events-none absolute bottom-full left-0 mb-2 z-50 w-max max-w-xs invisible group-hover/warn:visible opacity-0 group-hover/warn:opacity-100 transition-opacity duration-150 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 shadow-xl">
            <p className="text-xs font-semibold text-yellow-400 mb-1.5">Blocked by:</p>
            <ul className="space-y-1">
              {task.dependencies?.filter(d => d.status !== 'COMPLETED' && d.status !== 'SKIPPED').map(d => (
                <li key={d.id} className="text-xs text-gray-200 leading-snug">{d.title}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Notes */}
      {task.notes && (
        <p className="text-xs text-muted-foreground italic border-l-2 border-border pl-2">{task.notes}</p>
      )}

      {/* Subtask progress + expand */}
      {task.subtasks?.length > 0 && (
        <div>
          <button
            onClick={() => setShowSubtasks(s => !s)}
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <svg className={`w-3 h-3 transition-transform ${showSubtasks ? 'rotate-90' : ''}`} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
            <span className="bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded-full text-xs font-medium">
              {task.subtaskProgress?.completed ?? 0}/{task.subtasks.length} subtasks done
            </span>
          </button>

          {showSubtasks && (
            <div className="mt-2 space-y-1 pl-3 border-l border-border">
              {task.subtasks.map(sub => (
                <div key={sub.id} className="flex items-center justify-between gap-2 py-1">
                  <span className={`text-xs text-foreground ${sub.status === 'SKIPPED' || sub.status === 'COMPLETED' ? 'text-muted-foreground' : ''} ${sub.status === 'SKIPPED' ? 'line-through' : ''}`}>
                    {sub.title}
                  </span>
                  <StatusBadge status={sub.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer actions */}
      {(canEdit || canDelete) && (
        <div className="flex items-center justify-between pt-1 border-t border-border mt-auto">
          {canEdit && onAddSubtask ? (
            <button
              onClick={() => onAddSubtask(task)}
              className="text-xs px-2.5 py-1 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md transition-colors"
            >
              + Subtask
            </button>
          ) : <span />}
          <div className="flex items-center gap-2">
            {canEdit && (
              <button
                onClick={() => onEdit(task)}
                className="text-xs px-2.5 py-1 text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded-md transition-colors"
              >
                Edit
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => onDelete(task.id)}
                className="text-xs px-2.5 py-1 text-red-400/70 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
