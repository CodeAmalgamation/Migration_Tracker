import * as XLSX from 'xlsx'

const STATUS_LABEL = {
  NOT_STARTED: 'Not Started',
  IN_PROGRESS:  'In Progress',
  BLOCKED:      'Blocked',
  COMPLETED:    'Completed',
  SKIPPED:      'Skipped',
}

function flattenTasks(tasks, phase) {
  const rows = []

  for (const root of tasks) {
    rows.push({
      Phase:        `Phase ${phase}`,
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
        Phase:        `Phase ${phase}`,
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
          Phase:        `Phase ${phase}`,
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

function applyStyles(ws, rows) {
  const cols = ['A','B','C','D','E','F','G','H','I','J','K','L']

  // Header row style
  cols.forEach(c => {
    const cell = ws[`${c}1`]
    if (!cell) return
    cell.s = {
      font:    { bold: true, color: { rgb: 'FFFFFFFF' } },
      fill:    { fgColor: { rgb: 'FF1E293B' } },
      border:  { bottom: { style: 'thin', color: { rgb: 'FF334155' } } },
      alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
    }
  })

  rows.forEach((row, i) => {
    const r = i + 2 // 1-indexed + header
    const isCategory = row.Level === 'Category'
    const isSub      = row.Level === 'Sub-Task'

    cols.forEach(c => {
      const cell = ws[`${c}${r}`]
      if (!cell) return
      cell.s = {
        font:      { bold: isCategory, color: { rgb: isCategory ? 'FFFFFFFF' : (isSub ? 'FF94A3B8' : 'FFE2E8F0') } },
        fill:      { fgColor: { rgb: isCategory ? 'FF0F172A' : (isSub ? 'FF1E293B' : 'FF111827') } },
        alignment: { vertical: 'center', wrapText: c === 'J' || c === 'K' },
        border: {
          bottom: { style: 'thin', color: { rgb: 'FF1F2937' } },
          right:  { style: 'thin', color: { rgb: 'FF1F2937' } },
        },
      }
    })

    // Priority cell (col F = index 5 → F)
    const prioCell = ws[`F${r}`]
    if (prioCell && PRIORITY_FILL[row.Priority]) {
      prioCell.s = { ...prioCell.s, font: { bold: true, color: { rgb: 'FF000000' } }, fill: { fgColor: { rgb: PRIORITY_FILL[row.Priority] } } }
    }

    // Status cell (col G)
    const statusCell = ws[`G${r}`]
    if (statusCell && STATUS_FILL[row.Status]) {
      statusCell.s = { ...statusCell.s, font: { bold: false, color: { rgb: 'FFFFFFFF' } }, fill: { fgColor: { rgb: STATUS_FILL[row.Status] } } }
    }
  })
}

export function exportTasksToExcel(tasks1, tasks2, tasks3 = []) {
  const wb = XLSX.utils.book_new()

  const allRows = [
    ...flattenTasks(tasks1, 1),
    ...flattenTasks(tasks2, 2),
    ...flattenTasks(tasks3, 3),
  ]

  const ws = XLSX.utils.json_to_sheet(allRows)

  // Column widths
  ws['!cols'] = [
    { wch: 10 },  // Phase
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

  // Row heights
  ws['!rows'] = [{ hpt: 22 }] // header
  allRows.forEach((_, i) => { ws['!rows'][i + 1] = { hpt: 18 } })

  // Freeze header row
  ws['!freeze'] = { xSplit: 0, ySplit: 1, topLeftCell: 'A2', activePane: 'bottomLeft' }

  applyStyles(ws, allRows)

  XLSX.utils.book_append_sheet(wb, ws, 'Migration Tasks')

  const date = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(wb, `nadc-migration-tasks-${date}.xlsx`)
}
