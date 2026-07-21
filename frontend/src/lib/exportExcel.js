import * as XLSX from 'xlsx'

const STATUS_LABEL = {
  NOT_STARTED: 'Not Started',
  IN_PROGRESS:  'In Progress',
  BLOCKED:      'Blocked',
  COMPLETED:    'Completed',
  SKIPPED:      'Skipped',
}

function flattenTasks(tasks) {
  const rows = []

  for (const root of tasks) {
    rows.push({
      Category:     root.title,
      'Sub-Category': '',
      Title:        root.title,
      Level:        'Category',
      Priority:     root.priority,
      Status:       STATUS_LABEL[root.status] ?? root.status,
      'Assigned To': root.assignedTo ?? '',
      Environments: (root.environments ?? []).join(', '),
      Description:  root.description ?? '',
      Notes:        root.notes ?? '',
      'Last Updated': root.lastUpdated ? new Date(root.lastUpdated).toLocaleDateString() : '',
    })

    for (const sub of root.subtasks ?? []) {
      rows.push({
        Category:     root.title,
        'Sub-Category': '',
        Title:        sub.title,
        Level:        'Task',
        Priority:     sub.priority,
        Status:       STATUS_LABEL[sub.status] ?? sub.status,
        'Assigned To': sub.assignedTo ?? '',
        Environments: (sub.environments ?? []).join(', '),
        Description:  sub.description ?? '',
        Notes:        sub.notes ?? '',
        'Last Updated': sub.lastUpdated ? new Date(sub.lastUpdated).toLocaleDateString() : '',
      })

      for (const subsub of sub.subtasks ?? []) {
        rows.push({
          Category:     root.title,
          'Sub-Category': sub.title,
          Title:        subsub.title,
          Level:        'Sub-Task',
          Priority:     subsub.priority,
          Status:       STATUS_LABEL[subsub.status] ?? subsub.status,
          'Assigned To': subsub.assignedTo ?? '',
          Environments: (subsub.environments ?? []).join(', '),
          Description:  subsub.description ?? '',
          Notes:        subsub.notes ?? '',
          'Last Updated': subsub.lastUpdated ? new Date(subsub.lastUpdated).toLocaleDateString() : '',
        })
      }
    }
  }

  return rows
}

const PRIORITY_FILL = {
  CRITICAL: 'FFFF4444',
  HIGH:     'FFFF8C00',
  MEDIUM:   'FFFFCC00',
  LOW:      'FF90EE90',
}

const STATUS_FILL = {
  'Completed':   'FF22C55E',
  'In Progress': 'FF3B82F6',
  'Blocked':     'FFEF4444',
  'Skipped':     'FF6B7280',
  'Not Started': 'FF374151',
}

// Columns: A=Category B=Sub-Category C=Title D=Level E=Priority F=Status
//          G=Assigned To H=Environments I=Description J=Notes K=Last Updated
const COLS = ['A','B','C','D','E','F','G','H','I','J','K']

function applyStyles(ws, rows) {
  // Header row
  COLS.forEach(c => {
    const cell = ws[`${c}1`]
    if (!cell) return
    cell.s = {
      font:      { bold: true, color: { rgb: 'FFFFFFFF' } },
      fill:      { fgColor: { rgb: 'FF1E293B' } },
      border:    { bottom: { style: 'thin', color: { rgb: 'FF334155' } } },
      alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
    }
  })

  rows.forEach((row, i) => {
    const r = i + 2
    const isCategory = row.Level === 'Category'
    const isSub      = row.Level === 'Sub-Task'

    COLS.forEach(c => {
      const cell = ws[`${c}${r}`]
      if (!cell) return
      cell.s = {
        font:      { bold: isCategory, color: { rgb: isCategory ? 'FFFFFFFF' : (isSub ? 'FF94A3B8' : 'FFE2E8F0') } },
        fill:      { fgColor: { rgb: isCategory ? 'FF0F172A' : (isSub ? 'FF1E293B' : 'FF111827') } },
        alignment: { vertical: 'center', wrapText: c === 'I' || c === 'J' },
        border: {
          bottom: { style: 'thin', color: { rgb: 'FF1F2937' } },
          right:  { style: 'thin', color: { rgb: 'FF1F2937' } },
        },
      }
    })

    // Priority cell (col E)
    const prioCell = ws[`E${r}`]
    if (prioCell && PRIORITY_FILL[row.Priority]) {
      prioCell.s = { ...prioCell.s, font: { bold: true, color: { rgb: 'FF000000' } }, fill: { fgColor: { rgb: PRIORITY_FILL[row.Priority] } } }
    }

    // Status cell (col F)
    const statusCell = ws[`F${r}`]
    if (statusCell && STATUS_FILL[row.Status]) {
      statusCell.s = { ...statusCell.s, font: { bold: false, color: { rgb: 'FFFFFFFF' } }, fill: { fgColor: { rgb: STATUS_FILL[row.Status] } } }
    }
  })
}

function buildSheet(tasks) {
  const rows = flattenTasks(tasks)
  const ws = XLSX.utils.json_to_sheet(rows)

  ws['!cols'] = [
    { wch: 30 },  // Category
    { wch: 28 },  // Sub-Category
    { wch: 55 },  // Title
    { wch: 11 },  // Level
    { wch: 10 },  // Priority
    { wch: 13 },  // Status
    { wch: 18 },  // Assigned To
    { wch: 16 },  // Environments
    { wch: 40 },  // Description
    { wch: 30 },  // Notes
    { wch: 14 },  // Last Updated
  ]

  ws['!rows'] = [{ hpt: 22 }]
  rows.forEach((_, i) => { ws['!rows'][i + 1] = { hpt: 18 } })

  ws['!freeze'] = { xSplit: 0, ySplit: 1, topLeftCell: 'A2', activePane: 'bottomLeft' }

  applyStyles(ws, rows)
  return ws
}

export function exportTasksToExcel(tasks1, tasks2, tasks3 = []) {
  const wb = XLSX.utils.book_new()

  const phases = [
    { label: 'Phase 1', tasks: tasks1 },
    { label: 'Phase 2', tasks: tasks2 },
    { label: 'Phase 3', tasks: tasks3 },
  ]

  for (const { label, tasks } of phases) {
    if (tasks?.length > 0) {
      XLSX.utils.book_append_sheet(wb, buildSheet(tasks), label)
    }
  }

  const date = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(wb, `nadc-migration-tasks-${date}.xlsx`)
}
