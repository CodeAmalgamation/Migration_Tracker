import { useState } from 'react'
import { phaseExternalDepApi } from '../api/client'

const STATUS_LABELS = { MET: 'Met', PENDING: 'Pending' }

export default function PhaseExternalDepsSection({ phase, deps, canEdit, onChanged }) {
  const [open, setOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const phaseDeps = deps.filter(d => d.phase === phase)
  const metCount = phaseDeps.filter(d => d.status === 'MET').length
  const total = phaseDeps.length

  async function handleAdd(e) {
    e.preventDefault()
    if (!newName.trim()) return
    setSaving(true)
    setError('')
    try {
      await phaseExternalDepApi.create(phase, newName.trim())
      setNewName('')
      setAdding(false)
      onChanged()
    } catch (err) {
      setError('Failed to add dependency')
    } finally {
      setSaving(false)
    }
  }

  async function handleToggle(dep) {
    try {
      await phaseExternalDepApi.update(dep.id, { status: dep.status === 'MET' ? 'PENDING' : 'MET' })
      onChanged()
    } catch {
      setError('Failed to update status')
    }
  }

  async function handleRename(dep) {
    if (!editName.trim()) return
    setSaving(true)
    setError('')
    try {
      await phaseExternalDepApi.update(dep.id, { name: editName.trim() })
      setEditingId(null)
      onChanged()
    } catch {
      setError('Failed to rename')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    try {
      await phaseExternalDepApi.delete(id)
      onChanged()
    } catch {
      setError('Failed to delete')
    }
  }

  return (
    <div className="mb-4 rounded-lg border border-gray-700 bg-gray-800/50">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-gray-300 hover:text-white"
      >
        <span className="flex items-center gap-2">
          <span>{open ? '▾' : '▸'}</span>
          <span>External Dependencies</span>
          {total > 0 && (
            <span className={`ml-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
              metCount === total ? 'bg-green-700 text-green-100' : 'bg-yellow-700/70 text-yellow-100'
            }`}>
              {metCount}/{total} met
            </span>
          )}
        </span>
        {canEdit && (
          <button
            onClick={e => { e.stopPropagation(); setOpen(true); setAdding(true) }}
            className="rounded px-2 py-0.5 text-xs bg-blue-700 hover:bg-blue-600 text-white"
          >
            + Add
          </button>
        )}
      </button>

      {open && (
        <div className="border-t border-gray-700 px-4 pb-3 pt-2">
          {error && <p className="mb-2 text-xs text-red-400">{error}</p>}

          {phaseDeps.length === 0 && !adding && (
            <p className="text-xs text-gray-500 py-1">No external dependencies defined.</p>
          )}

          <ul className="space-y-1.5">
            {phaseDeps.map(dep => (
              <li key={dep.id} className="flex items-center gap-2 text-sm">
                {canEdit && (
                  <button
                    onClick={() => handleToggle(dep)}
                    title="Toggle status"
                    className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                      dep.status === 'MET'
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-gray-500 bg-transparent text-transparent'
                    }`}
                  >
                    ✓
                  </button>
                )}
                {!canEdit && (
                  <span className={`flex-shrink-0 w-2.5 h-2.5 rounded-full ${
                    dep.status === 'MET' ? 'bg-green-500' : 'bg-yellow-500'
                  }`} />
                )}

                {editingId === dep.id ? (
                  <form
                    className="flex flex-1 items-center gap-1"
                    onSubmit={e => { e.preventDefault(); handleRename(dep) }}
                  >
                    <input
                      autoFocus
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="flex-1 rounded bg-gray-700 px-2 py-0.5 text-xs text-white outline-none"
                    />
                    <button type="submit" disabled={saving} className="text-xs text-green-400 hover:text-green-300">Save</button>
                    <button type="button" onClick={() => setEditingId(null)} className="text-xs text-gray-500 hover:text-gray-300">Cancel</button>
                  </form>
                ) : (
                  <>
                    <span className={`flex-1 ${dep.status === 'MET' ? 'line-through text-gray-500' : 'text-gray-200'}`}>
                      {dep.name}
                    </span>
                    <span className={`text-xs ${dep.status === 'MET' ? 'text-green-400' : 'text-yellow-400'}`}>
                      {STATUS_LABELS[dep.status] ?? dep.status}
                    </span>
                    {canEdit && (
                      <>
                        <button
                          onClick={() => { setEditingId(dep.id); setEditName(dep.name) }}
                          className="text-xs text-gray-500 hover:text-gray-300"
                          title="Rename"
                        >
                          ✎
                        </button>
                        <button
                          onClick={() => handleDelete(dep.id)}
                          className="text-xs text-gray-500 hover:text-red-400"
                          title="Delete"
                        >
                          ✕
                        </button>
                      </>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>

          {canEdit && adding && (
            <form onSubmit={handleAdd} className="mt-2 flex items-center gap-2">
              <input
                autoFocus
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Dependency name..."
                className="flex-1 rounded bg-gray-700 px-2 py-1 text-xs text-white placeholder-gray-500 outline-none"
              />
              <button
                type="submit"
                disabled={saving || !newName.trim()}
                className="rounded bg-blue-700 px-2 py-1 text-xs text-white hover:bg-blue-600 disabled:opacity-50"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => { setAdding(false); setNewName('') }}
                className="text-xs text-gray-500 hover:text-gray-300"
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
