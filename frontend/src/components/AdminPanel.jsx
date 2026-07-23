import { useRef, useState } from 'react'
import { adminApi } from '../api/client'
import { parseExcelToTasks } from '../lib/importExcel'

export default function AdminPanel({ onDataChanged }) {
  const fileRef = useRef(null)
  const xlsxRef = useRef(null)
  const [status, setStatus] = useState(null) // { type: 'success'|'error', msg }
  const [busy, setBusy] = useState(false)
  const [importPreview, setImportPreview] = useState(null) // { filename, phaseMap }
  const [orphanList, setOrphanList] = useState(null) // [{ phase, title }]

  function msg(type, text) { setStatus({ type, text }) }
  function clearMsg() { setStatus(null) }

  async function handleUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    setBusy(true); clearMsg()
    try {
      const result = await adminApi.upload(file)
      const detail = `${result.created} created, ${result.updated} updated`
      const warns = result.warnings?.length ? ` · ${result.warnings.length} warning(s)` : ''
      msg('success', `Upload complete — ${detail}${warns}`)
      onDataChanged()
    } catch (err) {
      msg('error', `Upload failed: ${extractError(err)}`)
    } finally {
      setBusy(false)
    }
  }

  async function handleExport() {
    setBusy(true); clearMsg()
    try {
      const data = await adminApi.export()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `nadc-tasks-export-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      msg('success', 'Export downloaded')
    } catch {
      msg('error', 'Export failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleReset() {
    if (!window.confirm('Delete ALL tasks (both phases)? This cannot be undone.\n\nUse "Export" first to save a backup.')) return
    setBusy(true); clearMsg()
    try {
      await adminApi.reset()
      msg('success', 'All tasks deleted')
      onDataChanged()
    } catch {
      msg('error', 'Reset failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleResetReload() {
    if (!window.confirm('Delete ALL tasks and reload from the last uploaded template?\n\nAll current progress will be lost.')) return
    setBusy(true); clearMsg()
    try {
      const result = await adminApi.resetReload()
      const detail = `${result.created} tasks created`
      const warns = result.warnings?.length ? ` · ${result.warnings.length} warning(s)` : ''
      msg('success', `Reset & Reload complete — ${detail}${warns}`)
      onDataChanged()
    } catch (err) {
      msg('error', `Reset & Reload failed: ${extractError(err)}`)
    } finally {
      setBusy(false)
    }
  }

  async function handleXlsxSelect(e) {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    setBusy(true); clearMsg(); setOrphanList(null)
    try {
      const phaseMap = await parseExcelToTasks(file)
      const phases = Object.keys(phaseMap).map(Number).sort()
      if (phases.length === 0) {
        msg('error', 'No valid Phase tabs found in this file (sheets must be named "Phase 1", "Phase 2", etc.)')
        return
      }
      setImportPreview({ filename: file.name, phaseMap, phases })
    } catch (err) {
      msg('error', `Failed to parse file: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  async function handleImportConfirm() {
    if (!importPreview) return
    setBusy(true); clearMsg(); setOrphanList(null)
    const { phaseMap, phases } = importPreview
    setImportPreview(null)
    try {
      let totalCreated = 0, totalUpdated = 0, totalUnchanged = 0
      const allOrphans = []
      for (const phase of phases) {
        const result = await adminApi.syncTasks(phase, phaseMap[phase])
        totalCreated += result.created ?? 0
        totalUpdated += result.updated ?? 0
        totalUnchanged += result.unchanged ?? 0
        if (result.orphaned?.length) {
          result.orphaned.forEach(o => allOrphans.push({ phase, title: o.title }))
        }
      }
      const detail = `${totalCreated} created, ${totalUpdated} updated, ${totalUnchanged} unchanged`
      const orphanNote = allOrphans.length ? ` · ${allOrphans.length} orphaned (not in file)` : ''
      msg('success', `Sync complete — ${detail}${orphanNote}`)
      if (allOrphans.length) setOrphanList(allOrphans)
      onDataChanged()
    } catch (err) {
      msg('error', `Sync failed: ${extractError(err)}`)
    } finally {
      setBusy(false)
    }
  }

  function countTasks(tasks) {
    let n = 0
    for (const t of tasks) {
      n++
      for (const s of t.subtasks ?? []) {
        n++
        n += (s.subtasks ?? []).length
      }
    }
    return n
  }

  return (
    <>
      <div className="border-b border-border bg-card/30 px-6 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide mr-1">Admin</span>

          {/* Upload JSON/YAML Template */}
          <input ref={fileRef} type="file" accept=".json,.yaml,.yml" className="hidden" onChange={handleUpload} />
          <AdminBtn onClick={() => fileRef.current?.click()} disabled={busy} variant="default"
            icon={<UploadIcon />} label="Upload Template" />

          {/* Import Excel */}
          <input ref={xlsxRef} type="file" accept=".xlsx" className="hidden" onChange={handleXlsxSelect} />
          <AdminBtn onClick={() => { xlsxRef.current?.click(); clearMsg(); setOrphanList(null) }} disabled={busy} variant="default"
            icon={<TableIcon />} label="Import Excel" />

          {/* Export */}
          <AdminBtn onClick={handleExport} disabled={busy} variant="default"
            icon={<DownloadIcon />} label="Export Tasks" />

          {/* Reset & Reload */}
          <AdminBtn onClick={handleResetReload} disabled={busy} variant="warning"
            icon={<RefreshIcon />} label="Reset & Reload" />

          {/* Reset */}
          <AdminBtn onClick={handleReset} disabled={busy} variant="danger"
            icon={<TrashIcon />} label="Reset All" />

          {/* Status message */}
          {status && (
            <span className={`ml-2 text-xs ${status.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
              {status.type === 'success' ? '✓' : '✗'} {status.text}
            </span>
          )}
        </div>

        {/* Orphaned tasks inline list */}
        {orphanList && (
          <div className="mt-2 text-xs text-yellow-400">
            <span className="font-medium">Orphaned tasks (exist in DB but not in file):</span>
            <span className="ml-2 text-muted-foreground">
              {orphanList.map(o => `[P${o.phase}] ${o.title}`).join(' · ')}
            </span>
            <button onClick={() => setOrphanList(null)} className="ml-3 text-muted-foreground hover:text-foreground">✕</button>
          </div>
        )}
      </div>

      {/* Import preview modal */}
      {importPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-card border border-border rounded-xl shadow-2xl p-6 w-full max-w-md mx-4">
            <h3 className="text-sm font-semibold text-foreground mb-1">Import Excel Preview</h3>
            <p className="text-xs text-muted-foreground mb-4 truncate">{importPreview.filename}</p>

            <div className="space-y-2 mb-5">
              {importPreview.phases.map(phase => (
                <div key={phase} className="flex justify-between text-xs">
                  <span className="text-foreground">Phase {phase}</span>
                  <span className="text-muted-foreground">
                    {countTasks(importPreview.phaseMap[phase])} tasks
                    ({importPreview.phaseMap[phase].length} categories)
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground mb-5">
              Definition fields (title, description, priority, environments, notes) will be updated.
              Runtime fields (status, assignee, start date) will be preserved.
              Tasks in the DB but not in this file will be reported as orphaned.
            </p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setImportPreview(null)}
                className="text-xs px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleImportConfirm}
                disabled={busy}
                className="text-xs px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-40"
              >
                Apply Sync
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function AdminBtn({ onClick, disabled, variant, icon, label }) {
  const base = 'flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-colors disabled:opacity-40'
  const styles = {
    default: 'text-muted-foreground border-border hover:text-foreground hover:border-foreground/30',
    warning: 'text-yellow-400 border-yellow-500/20 hover:bg-yellow-500/10',
    danger:  'text-red-400 border-red-500/20 hover:bg-red-500/10',
  }
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${styles[variant]}`}>
      {icon}
      {label}
    </button>
  )
}

function extractError(err) {
  try { return JSON.parse(err.message.replace(/^Request failed \(\d+\): /, '')).error ?? err.message } catch { return err.message }
}

const UploadIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
)
const DownloadIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
)
const RefreshIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
)
const TrashIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)
const TableIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18M10 3v18M3 6a3 3 0 013-3h12a3 3 0 013 3v12a3 3 0 01-3 3H6a3 3 0 01-3-3V6z" />
  </svg>
)
