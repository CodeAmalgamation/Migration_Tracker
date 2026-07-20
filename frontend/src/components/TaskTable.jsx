import { useState } from 'react'
import {
  DndContext, DragOverlay, closestCenter,
  PointerSensor, KeyboardSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import {
  SortableContext, useSortable,
  verticalListSortingStrategy, arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { StatusBadge, PriorityDot, EnvBadge } from './StatusBadge'
import { PRIORITY_META, formatDate } from '../lib/taskConstants'
import { taskApi } from '../api/client'

// Only collide with items from the same SortableContext group
function sameGroupCollision(args) {
  const activeContainerId = args.active?.data?.current?.sortable?.containerId
  if (!activeContainerId) return closestCenter(args)
  return closestCenter({
    ...args,
    droppableContainers: args.droppableContainers.filter(
      c => c.data?.current?.sortable?.containerId === activeContainerId
    ),
  })
}

function GripIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 16 16">
      <circle cx="5" cy="4"  r="1.2" /><circle cx="11" cy="4"  r="1.2" />
      <circle cx="5" cy="8"  r="1.2" /><circle cx="11" cy="8"  r="1.2" />
      <circle cx="5" cy="12" r="1.2" /><circle cx="11" cy="12" r="1.2" />
    </svg>
  )
}

function flattenAll(taskList) {
  return taskList.flatMap(t => [t, ...flattenAll(t.subtasks ?? [])])
}

export default function TaskTable({ tasks, onEdit, onDelete, canEdit, canDelete, onAddSubtask, onTasksChanged, onViewDetail }) {
  const [expanded, setExpanded] = useState(new Set())
  const [activeId, setActiveId] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function toggle(id) {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function findGroup(containerId) {
    if (containerId === 'root') return tasks
    const parentId = Number(containerId.replace('sub-', ''))
    const parent = flattenAll(tasks).find(t => t.id === parentId)
    return parent?.subtasks ?? null
  }

  async function handleDragEnd({ active, over }) {
    setActiveId(null)
    if (!over || active.id === over.id) return

    const activeCid = active.data.current?.sortable?.containerId
    const overCid   = over.data.current?.sortable?.containerId
    if (!activeCid || activeCid !== overCid) return

    const group = findGroup(activeCid)
    if (!group) return

    const oldIndex = group.findIndex(t => t.id === active.id)
    const newIndex  = group.findIndex(t => t.id === over.id)
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return

    const updates = arrayMove(group, oldIndex, newIndex).map((t, i) => ({ id: t.id, sortOrder: i }))
    try {
      await taskApi.reorder(updates)
    } finally {
      onTasksChanged?.()
    }
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm border border-dashed border-border rounded-xl">
        No tasks yet. Add one to get started.
      </div>
    )
  }

  const activeTask = activeId ? flattenAll(tasks).find(t => t.id === activeId) : null
  const rowProps = { expanded, onToggle: toggle, onEdit, onDelete, canEdit, canDelete, onAddSubtask, onViewDetail }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={sameGroupCollision}
      onDragStart={({ active }) => setActiveId(active.id)}
      onDragEnd={handleDragEnd}
    >
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-card/50 text-xs uppercase tracking-wide text-muted-foreground">
              <th className="w-6 px-2 py-3" />
              <th className="w-8 px-3 py-3" />
              <th className="w-6 px-2 py-3" />
              <th className="px-3 py-3 text-left">Title</th>
              <th className="px-3 py-3 text-left">Status</th>
              <th className="px-3 py-3 text-left hidden md:table-cell">Assigned To</th>
              <th className="px-3 py-3 text-left hidden lg:table-cell">Environments</th>
              <th className="px-3 py-3 text-left hidden lg:table-cell">Updated</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <SortableContext id="root" items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
            {tasks.map(task => (
              <tbody key={task.id}>
                <SortableTaskRow task={task} depth={0} {...rowProps} />
                {expanded.has(task.id) && task.subtasks?.length > 0 && (
                  <SortableContext id={`sub-${task.id}`} items={task.subtasks.map(s => s.id)} strategy={verticalListSortingStrategy}>
                    {task.subtasks.map(sub => (
                      <>
                        <SortableTaskRow key={sub.id} task={sub} depth={1} {...rowProps} />
                        {expanded.has(sub.id) && sub.subtasks?.length > 0 && (
                          <SortableContext id={`sub-${sub.id}`} items={sub.subtasks.map(s => s.id)} strategy={verticalListSortingStrategy}>
                            {sub.subtasks.map(subsub => (
                              <SortableTaskRow key={subsub.id} task={subsub} depth={2} {...rowProps} />
                            ))}
                          </SortableContext>
                        )}
                      </>
                    ))}
                  </SortableContext>
                )}
              </tbody>
            ))}
          </SortableContext>
        </table>
      </div>

      <DragOverlay dropAnimation={null}>
        {activeTask && (
          <table className="w-full text-sm">
            <tbody>
              <tr className="bg-card border border-primary/40 shadow-xl">
                <td className="px-2 py-3 w-6 text-muted-foreground/40"><GripIcon /></td>
                <td className="w-8 px-3 py-3" />
                <td className="px-2 py-3 w-6"><PriorityDot priority={activeTask.priority} /></td>
                <td className="px-3 py-3 font-medium text-foreground max-w-xs truncate">{activeTask.title}</td>
                <td className="px-3 py-3"><StatusBadge status={activeTask.status} /></td>
                <td colSpan={4} />
              </tr>
            </tbody>
          </table>
        )}
      </DragOverlay>
    </DndContext>
  )
}

function SortableTaskRow({ task, depth, expanded, onToggle, onEdit, onDelete, canEdit, canDelete, onAddSubtask, onViewDetail }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })

  const hasChildren = task.subtasks?.length > 0
  const isExpanded  = expanded.has(task.id)
  const isSkipped   = task.status === 'SKIPPED'

  // Browsers don't support CSS transforms on <tr>; we apply translate via margin trick
  // and rely on the DragOverlay for the ghost. Other rows reorder on drop (state reload).
  const dragRowStyle = canEdit
    ? { touchAction: 'none', cursor: isDragging ? 'grabbing' : 'grab' }
    : {}

  return (
    <tr
      ref={setNodeRef}
      {...(canEdit ? attributes : {})}
      {...(canEdit ? listeners : {})}
      style={dragRowStyle}
      className={`group bg-card hover:bg-muted/20 transition-colors border-b border-border last:border-0
        ${depth > 0 ? 'bg-muted/5' : ''}
        ${isDragging ? 'opacity-30 bg-primary/5' : ''}`}
    >
      {/* Drag handle — visual indicator only, events are on the <tr> */}
      <td className="px-2 py-3 w-6">
        {canEdit ? (
          <span className="block text-muted-foreground/20 group-hover:text-muted-foreground/50 transition-colors">
            <GripIcon />
          </span>
        ) : <span className="block w-3.5" />}
      </td>

      {/* Expand toggle */}
      <td className="px-3 py-3 w-8" onPointerDown={e => e.stopPropagation()}>
        {hasChildren ? (
          <button onClick={() => onToggle(task.id)} className="text-muted-foreground hover:text-foreground transition-colors">
            <svg className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        ) : null}
      </td>

      {/* Priority dot */}
      <td className="px-2 py-3 w-6">
        <PriorityDot priority={task.priority} />
      </td>

      {/* Title */}
      <td className="px-3 py-3" onPointerDown={e => e.stopPropagation()}>
        <div style={{ paddingLeft: depth * 20 }} className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => onViewDetail?.(task)}
            className={`font-medium text-left truncate hover:text-primary transition-colors ${isSkipped ? 'line-through text-muted-foreground' : 'text-foreground'}`}
          >
            {task.title}
          </button>
          {task.subtaskProgress && (
            <span className="flex-shrink-0 text-xs bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded-full">
              {task.subtaskProgress.completed}/{task.subtaskProgress.total}
            </span>
          )}
          {task.hasDependencyWarning && (
            <span className="relative group/warn flex-shrink-0 text-yellow-400 cursor-default">
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div className="pointer-events-none absolute bottom-full right-0 mb-2 z-50 w-max max-w-xs invisible group-hover/warn:visible opacity-0 group-hover/warn:opacity-100 transition-opacity duration-150 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 shadow-xl">
                <p className="text-xs font-semibold text-yellow-400 mb-1.5">Blocked by:</p>
                <ul className="space-y-1">
                  {task.dependencies?.filter(d => d.status !== 'COMPLETED' && d.status !== 'SKIPPED').map(d => (
                    <li key={d.id} className="text-xs text-gray-200 leading-snug">{d.title}</li>
                  ))}
                </ul>
              </div>
            </span>
          )}
        </div>
      </td>


      {/* Status */}
      <td className="px-3 py-3"><StatusBadge status={task.status} /></td>

      {/* Assigned To */}
      <td className="px-3 py-3 text-muted-foreground hidden md:table-cell truncate max-w-[120px]">
        {task.assignedTo || '—'}
      </td>

      {/* Environments */}
      <td className="px-3 py-3 hidden lg:table-cell">
        <div className="flex flex-wrap gap-1">
          {task.environments?.length > 0
            ? task.environments.map(e => <EnvBadge key={e} env={e} />)
            : <span className="text-muted-foreground">—</span>}
        </div>
      </td>

      {/* Updated */}
      <td className="px-3 py-3 text-muted-foreground text-xs hidden lg:table-cell whitespace-nowrap">
        {formatDate(task.lastUpdated)}
      </td>

      {/* Actions */}
      <td className="px-3 py-3 text-right" onPointerDown={e => e.stopPropagation()}>
        <div className="flex items-center justify-end gap-1">
          {canEdit && onAddSubtask && depth < 2 && (
            <button
              onClick={() => onAddSubtask(task)}
              title="Add subtask"
              className="text-xs px-2 py-1 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded transition-colors"
            >
              +
            </button>
          )}
          {canEdit && (
            <button
              onClick={() => onEdit(task)}
              className="text-xs px-2 py-1 text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded transition-colors"
            >
              Edit
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(task.id)}
              className="text-xs px-2 py-1 text-red-400/70 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
            >
              Del
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}
