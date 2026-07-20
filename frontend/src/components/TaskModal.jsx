import { useState, useEffect } from 'react'
import { taskApi } from '../api/client'
import { STATUSES, PRIORITIES, ENVIRONMENTS, STATUS_META, PRIORITY_META, flattenTasks } from '../lib/taskConstants'

const EMPTY_FORM = {
  title: '', description: '', status: 'NOT_STARTED', priority: 'MEDIUM',
  assignedTo: '', environments: [], notes: '', parentId: '',
  startDate: '', command: '', expectedOutput: '', rollbackAction: '',
  dependencyIds: [], sortOrder: 0,
}

function formFromTask(task) {
  if (!task) return EMPTY_FORM
  return {
    title: task.title ?? '',
    description: task.description ?? '',
    status: task.status ?? 'NOT_STARTED',
    priority: task.priority ?? 'MEDIUM',
    assignedTo: task.assignedTo ?? '',
    environments: task.environments ?? [],
    notes: task.notes ?? '',
    parentId: task.parentId ?? '',
    startDate: task.startDate ?? '',
    command: task.command ?? '',
    expectedOutput: task.expectedOutput ?? '',
    rollbackAction: task.rollbackAction ?? '',
    dependencyIds: task.dependencies?.map(d => d.id) ?? [],
    sortOrder: task.sortOrder ?? 0,
  }
}

export default function TaskModal({ task, phase, allTasks, onSave, onClose, initialParentId }) {
  const [form, setForm] = useState(() => {
    const base = formFromTask(task)
    if (!task && initialParentId) base.parentId = initialParentId
    return base
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const base = formFromTask(task)
    if (!task && initialParentId) base.parentId = initialParentId
    setForm(base)
  }, [task, initialParentId])

  const isEdit = !!task
  const flatAll = flattenTasks(allTasks).filter(t => t.id !== task?.id)
  const potentialParents = flatAll.filter(t => t.phase === phase)
  const potentialDeps = flatAll.filter(t => t.phase === phase && t.id !== task?.id)

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: null }))
  }

  function toggleEnv(env) {
    const next = form.environments.includes(env)
      ? form.environments.filter(e => e !== env)
      : [...form.environments, env]
    set('environments', next)
  }

  function toggleDep(id) {
    const next = form.dependencyIds.includes(id)
      ? form.dependencyIds.filter(d => d !== id)
      : [...form.dependencyIds, id]
    set('dependencyIds', next)
  }

  function validate() {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required'
    if (form.status === 'BLOCKED' && !form.notes.trim()) e.notes = 'Notes are required when status is BLOCKED'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description || null,
        phase,
        status: form.status,
        priority: form.priority,
        assignedTo: form.assignedTo || null,
        environments: form.environments,
        notes: form.notes || null,
        parentId: form.parentId ? Number(form.parentId) : null,
        startDate: form.startDate || null,
        command: form.command || null,
        expectedOutput: form.expectedOutput || null,
        rollbackAction: form.rollbackAction || null,
        dependencyIds: form.dependencyIds,
        sortOrder: form.sortOrder ?? 0,
      }
      if (isEdit) {
        await taskApi.update(task.id, payload)
      } else {
        await taskApi.create(payload)
      }
      onSave()
    } catch (err) {
      let msg = 'Save failed'
      try {
        const body = JSON.parse(err.message.replace(/^Request failed \(\d+\): /, ''))
        if (body.error) {
          msg = body.error
        } else if (body.errors) {
          msg = Object.values(body.errors).join('; ')
        }
      } catch {}
      setErrors({ _global: msg })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 overflow-y-auto p-4">
      <div className="w-full max-w-2xl bg-card border border-border rounded-xl shadow-2xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">
            {isEdit ? 'Edit Task' : `Add ${phase === 3 ? 'Runbook Step' : phase === 2 ? 'Dry Run Step' : 'Task'} — Phase ${phase}`}
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {errors._global && (
            <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {errors._global}
            </div>
          )}

          {/* Title */}
          <Field label="Title" required error={errors.title}>
            <input
              value={form.title}
              onChange={e => set('title', e.target.value)}
              className={input(errors.title)}
              placeholder="Task title"
            />
          </Field>

          {/* Description */}
          <Field label="Description">
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              rows={2}
              className={input()}
              placeholder="Optional description"
            />
          </Field>

          {/* Status + Priority */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Status">
              <select value={form.status} onChange={e => set('status', e.target.value)} className={input()}>
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
              </select>
            </Field>
            <Field label="Priority">
              <select value={form.priority} onChange={e => set('priority', e.target.value)} className={input()}>
                {PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_META[p].label}</option>)}
              </select>
            </Field>
          </div>

          {/* Notes (required when BLOCKED) */}
          <Field label="Notes" error={errors.notes} required={form.status === 'BLOCKED'}>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              rows={2}
              className={input(errors.notes)}
              placeholder={form.status === 'BLOCKED' ? 'Required when status is BLOCKED' : 'Optional notes'}
            />
          </Field>

          {/* Assigned To + Start Date */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Assigned To">
              <input
                value={form.assignedTo}
                onChange={e => set('assignedTo', e.target.value)}
                className={input()}
                placeholder="Team or person"
              />
            </Field>
            {phase === 1 && (
              <Field label="Start Date">
                <input
                  type="date"
                  value={form.startDate}
                  onChange={e => set('startDate', e.target.value)}
                  className={input()}
                />
              </Field>
            )}
          </div>

          {/* Environments */}
          <Field label="Environments">
            <div className="flex gap-3">
              {ENVIRONMENTS.map(env => (
                <label key={env} className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.environments.includes(env)}
                    onChange={() => toggleEnv(env)}
                    className="w-3.5 h-3.5 accent-primary"
                  />
                  <span className="text-sm text-foreground">{env}</span>
                </label>
              ))}
            </div>
          </Field>

          {/* Phase 2 / Phase 3 fields (command, expected output, rollback) */}
          {phase >= 2 && (
            <>
              <Field label="Command">
                <textarea
                  value={form.command}
                  onChange={e => set('command', e.target.value)}
                  rows={2}
                  className={`${input()} font-mono text-xs`}
                  placeholder="Shell command or script"
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Expected Output">
                  <textarea
                    value={form.expectedOutput}
                    onChange={e => set('expectedOutput', e.target.value)}
                    rows={2}
                    className={input()}
                    placeholder="What success looks like"
                  />
                </Field>
                <Field label="Rollback Action">
                  <textarea
                    value={form.rollbackAction}
                    onChange={e => set('rollbackAction', e.target.value)}
                    rows={2}
                    className={input()}
                    placeholder="Steps to revert"
                  />
                </Field>
              </div>
            </>
          )}

          {/* Parent Task */}
          {potentialParents.length > 0 && (
            <Field label="Parent Task">
              <select value={form.parentId} onChange={e => set('parentId', e.target.value)} className={input()}>
                <option value="">— None (root task) —</option>
                {potentialParents.map(t => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </Field>
          )}

          {/* Dependencies */}
          {potentialDeps.length > 0 && (
            <Field label="Depends On">
              <div className="max-h-32 overflow-y-auto border border-border rounded-lg p-2 space-y-1">
                {potentialDeps.map(t => (
                  <label key={t.id} className="flex items-center gap-2 cursor-pointer hover:bg-muted/30 rounded px-1 py-0.5">
                    <input
                      type="checkbox"
                      checked={form.dependencyIds.includes(t.id)}
                      onChange={() => toggleDep(t.id)}
                      className="w-3.5 h-3.5 accent-primary"
                    />
                    <span className="text-sm text-foreground truncate">{t.title}</span>
                    <span className="text-xs text-muted-foreground ml-auto">{t.status}</span>
                  </label>
                ))}
              </div>
            </Field>
          )}

          <div className="flex justify-end gap-3 pt-2 border-t border-border">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground border border-border rounded-lg hover:border-foreground/30 transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, children, error, required }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

function input(error) {
  return `w-full px-3 py-2 text-sm bg-input border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-colors ${error ? 'border-red-500' : 'border-border'}`
}
