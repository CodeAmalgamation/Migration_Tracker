import * as XLSX from 'xlsx'

export function parseExcelToTasks(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' })
        const result = {}

        for (const sheetName of wb.SheetNames) {
          const match = sheetName.match(/^Phase\s*(\d+)$/i)
          if (!match) continue
          const phase = parseInt(match[1], 10)
          const ws = wb.Sheets[sheetName]
          const rows = XLSX.utils.sheet_to_json(ws, { defval: '' })
          const tasks = buildTaskTree(rows)
          if (tasks.length > 0) result[phase] = tasks
        }

        resolve(result)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}

function buildTaskTree(rows) {
  const roots = []
  let currentRoot = null
  let currentSub = null

  for (const row of rows) {
    const level = String(row['Level'] || '').trim()
    const title = String(row['Title'] || '').trim()
    if (!title) continue

    const data = {
      title,
      description: str(row['Description']) || null,
      priority: str(row['Priority']).toUpperCase() || 'MEDIUM',
      environments: parseEnvs(row['Environments']),
      notes: str(row['Notes']) || null,
      subtasks: [],
    }

    if (level === 'Category') {
      currentRoot = { ...data, sortOrder: roots.length }
      roots.push(currentRoot)
      currentSub = null
    } else if (level === 'Task') {
      if (!currentRoot) continue
      currentSub = { ...data, sortOrder: currentRoot.subtasks.length }
      currentRoot.subtasks.push(currentSub)
    } else if (level === 'Sub-Task') {
      if (!currentSub) continue
      currentSub.subtasks.push({ ...data, sortOrder: currentSub.subtasks.length })
    }
  }

  return roots
}

function str(val) {
  return String(val || '').trim()
}

function parseEnvs(raw) {
  if (!raw) return []
  return String(raw).split(',').map(e => e.trim().toUpperCase()).filter(Boolean)
}
