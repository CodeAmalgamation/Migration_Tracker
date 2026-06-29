import { useRef, useState } from 'react'
import { adminApi } from '../api/client'

export default function AdminPanel({ onDataChanged }) {
  const fileRef = useRef(null)
  const [status, setStatus] = useState(null) // { type: 'success'|'error', msg }
  const [busy, setBusy] = useState(false)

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

  return (
    <div className="border-b border-border bg-card/30 px-6 py-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide mr-1">Admin</span>

        {/* Upload */}
        <input ref={fileRef} type="file" accept=".json,.yaml,.yml" className="hidden" onChange={handleUpload} />
        <AdminBtn onClick={() => fileRef.current?.click()} disabled={busy} variant="default"
          icon={<UploadIcon />} label="Upload Template" />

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
    </div>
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
