import { useState, useEffect } from 'react'
import { phaseDependencyApi } from '../api/client'

const PHASES = [1, 2, 3]
const PHASE_LABELS = {
  1: 'Phase 1 — Pre-Migration Setup',
  2: 'Phase 2 — Dry Run',
  3: 'Phase 3 — Runbook (Traffic Switch)',
}

export default function PhaseDepsModal({ onClose, onChanged }) {
  const [deps, setDeps] = useState([])
  const [loading, setLoading] = useState(true)
  const [addPhase, setAddPhase] = useState(2)
  const [addDepOn, setAddDepOn] = useState(1)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setLoading(true)
    try {
      setDeps(await phaseDependencyApi.list())
    } finally {
      setLoading(false)
    }
  }

  async function handleAdd() {
    if (addPhase === addDepOn) {
      setError('A phase cannot depend on itself')
      return
    }
    if (deps.some(d => d.phase === addPhase && d.dependsOnPhase === addDepOn)) {
      setError('This dependency already exists')
      return
    }
    setSaving(true)
    setError('')
    try {
      await phaseDependencyApi.add(addPhase, addDepOn)
      await load()
      onChanged()
    } catch (err) {
      setError(extractError(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    setSaving(true)
    setError('')
    try {
      await phaseDependencyApi.remove(id)
      await load()
      onChanged()
    } catch (err) {
      setError(extractError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-xl shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 className="text-base font-semibold text-foreground">Phase Gates</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Define which phases must be complete before another can begin
            </p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-muted/40">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">

          {/* Error */}
          {error && (
            <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          {/* Current dependencies */}
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">Current Gates</p>
            {loading ? (
              <p className="text-sm text-muted-foreground py-2">Loading…</p>
            ) : deps.length === 0 ? (
              <div className="text-sm text-muted-foreground border border-dashed border-border rounded-lg px-4 py-3 text-center">
                No phase gates configured. All phases are independent.
              </div>
            ) : (
              <div className="space-y-2">
                {deps.map(dep => (
                  <div
                    key={dep.id}
                    className="flex items-center justify-between gap-3 bg-muted/20 border border-border rounded-lg px-4 py-2.5"
                  >
                    <div className="flex items-center gap-2 text-sm min-w-0">
                      <span className="font-medium text-foreground whitespace-nowrap">Phase {dep.phase}</span>
                      <svg className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                      <span className="text-muted-foreground truncate">
                        requires <span className="text-foreground font-medium">Phase {dep.dependsOnPhase}</span> complete
                      </span>
                    </div>
                    <button
                      onClick={() => handleDelete(dep.id)}
                      disabled={saving}
                      title="Remove gate"
                      className="flex-shrink-0 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 p-1 rounded transition-colors disabled:opacity-40"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-border" />

          {/* Add new dependency */}
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">Add Gate</p>
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={addPhase}
                onChange={e => setAddPhase(Number(e.target.value))}
                className="text-sm bg-input border border-border rounded-lg px-3 py-1.5 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {PHASES.map(p => (
                  <option key={p} value={p}>{PHASE_LABELS[p]}</option>
                ))}
              </select>

              <span className="text-xs text-muted-foreground whitespace-nowrap">requires</span>

              <select
                value={addDepOn}
                onChange={e => setAddDepOn(Number(e.target.value))}
                className="text-sm bg-input border border-border rounded-lg px-3 py-1.5 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {PHASES.map(p => (
                  <option key={p} value={p}>{PHASE_LABELS[p]}</option>
                ))}
              </select>

              <span className="text-xs text-muted-foreground whitespace-nowrap">to be complete</span>
            </div>

            <button
              onClick={handleAdd}
              disabled={saving || addPhase === addDepOn}
              className="mt-3 w-full flex items-center justify-center gap-2 py-2 px-4 bg-primary/10 text-primary border border-primary/20 rounded-lg hover:bg-primary/20 transition-colors text-sm font-medium disabled:opacity-40"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {saving ? 'Saving…' : 'Add Gate'}
            </button>
            {addPhase === addDepOn && (
              <p className="text-xs text-muted-foreground mt-1.5 text-center">A phase cannot depend on itself</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function extractError(err) {
  try { return JSON.parse(err.message.replace(/^Request failed \(\d+\): /, '')).error ?? err.message } catch { return err.message }
}
