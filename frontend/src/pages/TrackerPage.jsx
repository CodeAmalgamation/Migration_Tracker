import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { taskApi, phaseDependencyApi, phaseExternalDepApi } from '../api/client'
import TaskTable from '../components/TaskTable'
import TaskCard from '../components/TaskCard'
import TaskModal from '../components/TaskModal'
import AdminPanel from '../components/AdminPanel'
import UsersModal from '../components/UsersModal'
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, useSortable, rectSortingStrategy, arrayMove } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { exportTasksToExcel } from '../lib/exportExcel'
import TaskDetailPanel from '../components/TaskDetailPanel'
import PhaseDepsModal from '../components/PhaseDepsModal'
import PhaseExternalDepsSection from '../components/PhaseExternalDepsSection'

const ROLE_BADGE = {
  ADMIN:      'bg-purple-500/10 text-purple-400 border-purple-500/20',
  PRIVILEGED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  VIEWER:     'bg-gray-500/10 text-gray-400 border-gray-500/20',
}

export default function TrackerPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [tasks1, setTasks1] = useState([])
  const [tasks2, setTasks2] = useState([])
  const [tasks3, setTasks3] = useState([])
  const [phaseStatuses, setPhaseStatuses] = useState({})   // { 1: true, 2: false, ... }
  const [phaseDeps, setPhaseDeps] = useState([])
  const [externalDeps, setExternalDeps] = useState([])
  const [environment, setEnvironment] = useState('')
  const [view, setView] = useState('table')
  const [modal, setModal] = useState(null) // { task, phase, parentId }
  const [detailTask, setDetailTask] = useState(null)
  const [showUsers, setShowUsers] = useState(false)
  const [showPhaseDeps, setShowPhaseDeps] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const canEdit = user?.role === 'ADMIN' || user?.role === 'PRIVILEGED'
  const canDelete = user?.role === 'ADMIN'

  const loadData = useCallback(async () => {
    setError('')
    try {
      const [p1, p2, p3, s1, s2, s3, deps, extDeps] = await Promise.all([
        taskApi.getPhase(1, environment),
        taskApi.getPhase(2, environment),
        taskApi.getPhase(3, environment),
        taskApi.phaseStatus(1),
        taskApi.phaseStatus(2),
        taskApi.phaseStatus(3),
        phaseDependencyApi.list(),
        phaseExternalDepApi.list(),
      ])
      setTasks1(p1)
      setTasks2(p2)
      setTasks3(p3)
      setPhaseStatuses({ 1: s1.hasIncomplete, 2: s2.hasIncomplete, 3: s3.hasIncomplete })
      setPhaseDeps(deps)
      setExternalDeps(extDeps)
    } catch {
      setError('Failed to load tasks. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }, [environment])

  useEffect(() => { loadData() }, [loadData])

  function handleLogout() { logout(); navigate('/login') }

  async function handleDelete(id) {
    if (!window.confirm('Delete this task and all its subtasks? This cannot be undone.')) return
    try {
      await taskApi.delete(id)
      loadData()
    } catch {
      alert('Failed to delete task.')
    }
  }

  function handleSave() { setModal(null); loadData() }

  const allTasks = [...tasks1, ...tasks2, ...tasks3]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card px-6 py-3 flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-base font-bold text-foreground tracking-tight">NADC Migration Tracker</h1>
          <p className="text-xs text-muted-foreground">
            Salem & Richardson → Columbus & Ottawa ·{' '}
            <span className="text-primary font-medium">Aug 15 go-live</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground hidden sm:block">{user?.username}</span>
          <span className={`text-xs font-medium border px-2 py-0.5 rounded-full ${ROLE_BADGE[user?.role] ?? ''}`}>
            {user?.role}
          </span>
          {user?.role === 'ADMIN' && (
            <>
              <button
                onClick={() => setShowPhaseDeps(true)}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors border border-border rounded px-2 py-0.5"
              >
                Phase Gates
              </button>
              <button
                onClick={() => setShowUsers(true)}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors border border-border rounded px-2 py-0.5"
              >
                Users
              </button>
            </>
          )}
          <button
            onClick={handleLogout}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>

      {/* Admin toolbar — ADMIN only */}
      {user?.role === 'ADMIN' && <AdminPanel onDataChanged={loadData} />}

      {/* Controls bar */}
      <div className="border-b border-border bg-card/50 px-6 py-2.5 flex items-center gap-3 flex-wrap">
        <select
          value={environment}
          onChange={e => setEnvironment(e.target.value)}
          className="text-sm bg-input border border-border rounded-lg px-3 py-1.5 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Environments</option>
          <option value="QA">QA</option>
          <option value="UAT">UAT</option>
          <option value="PRODUCTION">Production</option>
        </select>

        <button
          onClick={() => exportTasksToExcel(tasks1, tasks2, tasks3)}
          className="flex items-center gap-1.5 text-sm px-3 py-1.5 text-muted-foreground border border-border rounded-lg hover:text-foreground hover:border-border/80 hover:bg-muted/20 transition-colors ml-auto"
          title="Export to Excel"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
          </svg>
          Export
        </button>

        <div className="flex items-center gap-1 bg-input border border-border rounded-lg p-0.5">
          <ViewBtn active={view === 'table'} onClick={() => setView('table')} label="Table" icon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 6h18M3 14h18M3 18h18" />
            </svg>
          } />
          <ViewBtn active={view === 'card'} onClick={() => setView('card')} label="Card" icon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          } />
        </div>
      </div>

      {/* Phase gate banners — driven by phase_dependencies table */}
      {!loading && [2, 3].map(phase => {
        const blocking = phaseDeps
          .filter(d => d.phase === phase && phaseStatuses[d.dependsOnPhase])
          .map(d => `Phase ${d.dependsOnPhase}`)
        if (!blocking.length) return null
        return (
          <GateBanner
            key={phase}
            message={`Phase ${phase} is blocked — ${blocking.join(' & ')} ${blocking.length > 1 ? 'have' : 'has'} incomplete tasks. Complete or skip them first.`}
          />
        )
      })}

      {error && (
        <div className="px-6 py-2.5 bg-red-500/10 border-b border-red-500/20 text-sm text-red-400">{error}</div>
      )}

      <main className="px-6 py-6 max-w-screen-2xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center py-24 text-muted-foreground text-sm">Loading…</div>
        ) : (
          <>
            {/* Phase 1 */}
            <PhaseSection
              phase={1}
              title="Phase 1 — Pre-Migration Setup & Readiness"
              subtitle="Infrastructure, configuration, accounts, and application deployment before cutover"
              tasks={tasks1}
              externalDeps={externalDeps}
              view={view}
              canEdit={canEdit}
              canDelete={canDelete}
              onAdd={canEdit ? () => setModal({ task: null, phase: 1 }) : null}
              onEdit={task => setModal({ task, phase: task.phase })}
              onDelete={handleDelete}
              onAddSubtask={canEdit ? task => setModal({ task: null, phase: task.phase, parentId: task.id }) : null}
              onTasksChanged={loadData}
              onViewDetail={setDetailTask}
            />

            {/* Phase 2 divider */}
            <PhaseDivider label="Phase 2 — Dry Run" />

            {/* Phase 2 */}
            <PhaseSection
              phase={2}
              title="Phase 2 — Dry Run (Business Functionality)"
              subtitle="Full dry-run validating business functionality before traffic cutover"
              tasks={tasks2}
              externalDeps={externalDeps}
              view={view}
              canEdit={canEdit}
              canDelete={canDelete}
              onAdd={canEdit ? () => setModal({ task: null, phase: 2 }) : null}
              onEdit={task => setModal({ task, phase: task.phase })}
              onDelete={handleDelete}
              onAddSubtask={canEdit ? task => setModal({ task: null, phase: task.phase, parentId: task.id }) : null}
              onTasksChanged={loadData}
              onViewDetail={setDetailTask}
            />

            {/* Phase 3 divider */}
            <PhaseDivider label="Phase 3 — Runbook" />

            {/* Phase 3 */}
            <PhaseSection
              phase={3}
              title="Phase 3 — Runbook (Traffic Switch)"
              subtitle="Cutover steps executed on go-live day · Production only"
              tasks={tasks3}
              externalDeps={externalDeps}
              view={view}
              canEdit={canEdit}
              canDelete={canDelete}
              onAdd={canEdit ? () => setModal({ task: null, phase: 3 }) : null}
              onEdit={task => setModal({ task, phase: task.phase })}
              onDelete={handleDelete}
              onAddSubtask={canEdit ? task => setModal({ task: null, phase: task.phase, parentId: task.id }) : null}
              onTasksChanged={loadData}
              onViewDetail={setDetailTask}
            />
          </>
        )}
      </main>

      {detailTask && (
        <TaskDetailPanel
          task={detailTask}
          canEdit={canEdit}
          onEdit={task => setModal({ task, phase: task.phase })}
          onClose={() => setDetailTask(null)}
        />
      )}

      {modal && (
        <TaskModal
          task={modal.task}
          phase={modal.phase}
          allTasks={allTasks}
          initialParentId={modal.parentId ?? null}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}

      {showUsers && <UsersModal onClose={() => setShowUsers(false)} />}
      {showPhaseDeps && (
        <PhaseDepsModal
          onClose={() => setShowPhaseDeps(false)}
          onChanged={loadData}
        />
      )}
    </div>
  )
}

function PhaseSection({ phase, title, subtitle, tasks, externalDeps, view, canEdit, canDelete, onAdd, onEdit, onDelete, onAddSubtask, onTasksChanged, onViewDetail }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  async function handleCardReorder({ active, over }) {
    if (!over || active.id === over.id) return
    const oldIndex = tasks.findIndex(t => t.id === active.id)
    const newIndex  = tasks.findIndex(t => t.id === over.id)
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return
    const updates = arrayMove(tasks, oldIndex, newIndex).map((t, i) => ({ id: t.id, sortOrder: i }))
    try { await taskApi.reorder(updates) } finally { onTasksChanged?.() }
  }

  return (
    <section>
      <div className="flex items-start justify-between mb-4 gap-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        </div>
        {onAdd && (
          <button
            onClick={onAdd}
            className="flex-shrink-0 flex items-center gap-1.5 text-sm px-3 py-1.5 bg-primary/10 text-primary border border-primary/20 rounded-lg hover:bg-primary/20 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Task
          </button>
        )}
      </div>

      <PhaseExternalDepsSection
        phase={phase}
        deps={externalDeps}
        canEdit={canEdit}
        onChanged={onTasksChanged}
      />

      {view === 'table' ? (
        <TaskTable
          tasks={tasks}
          onEdit={onEdit}
          onDelete={onDelete}
          canEdit={canEdit}
          canDelete={canDelete}
          onAddSubtask={onAddSubtask}
          onTasksChanged={onTasksChanged}
          onViewDetail={onViewDetail}
        />
      ) : tasks.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm border border-dashed border-border rounded-xl">
          No tasks yet.{canEdit ? ' Add one to get started.' : ''}
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleCardReorder}>
          <SortableContext items={tasks.map(t => t.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {tasks.map(task => (
                <SortableTaskCard
                  key={task.id}
                  task={task}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  canEdit={canEdit}
                  canDelete={canDelete}
                  onAddSubtask={onAddSubtask}
                  onViewDetail={onViewDetail}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </section>
  )
}

function SortableTaskCard({ task, onViewDetail, ...props }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
    >
      <TaskCard task={task} dragHandleProps={{ ...attributes, ...listeners }} onViewDetail={onViewDetail} {...props} />
    </div>
  )
}

function GateBanner({ message }) {
  return (
    <div className="px-6 py-2.5 bg-yellow-500/10 border-b border-yellow-500/20 flex items-center gap-2 text-sm text-yellow-400">
      <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      {message}
    </div>
  )
}

function PhaseDivider({ label }) {
  return (
    <div className="relative my-10">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t-2 border-border" />
      </div>
      <div className="relative flex justify-center">
        <span className="bg-background px-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">
          {label}
        </span>
      </div>
    </div>
  )
}

function ViewBtn({ active, onClick, label, icon }) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`p-1.5 rounded transition-colors ${active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
    >
      {icon}
    </button>
  )
}
