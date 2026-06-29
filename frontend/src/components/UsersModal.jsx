import { useEffect, useState } from 'react'
import { userApi } from '../api/client'

const ROLES = ['ADMIN', 'PRIVILEGED', 'VIEWER']

const ROLE_COLORS = {
  ADMIN: 'text-red-400',
  PRIVILEGED: 'text-yellow-400',
  VIEWER: 'text-blue-400',
}

function Badge({ role }) {
  return (
    <span className={`text-xs font-semibold uppercase ${ROLE_COLORS[role] ?? 'text-gray-400'}`}>
      {role}
    </span>
  )
}

export default function UsersModal({ onClose }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editId, setEditId] = useState(null)
  const [editFields, setEditFields] = useState({})
  const [showAdd, setShowAdd] = useState(false)
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'VIEWER' })
  const [saving, setSaving] = useState(false)

  const currentUsername = localStorage.getItem('username')

  async function load() {
    setLoading(true)
    setError('')
    try {
      setUsers(await userApi.list())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  function startEdit(user) {
    setEditId(user.id)
    setEditFields({ role: user.role, active: user.active, newPassword: '' })
    setShowAdd(false)
  }

  function cancelEdit() {
    setEditId(null)
    setEditFields({})
  }

  async function saveEdit(id) {
    setSaving(true)
    setError('')
    try {
      const payload = {}
      if (editFields.role) payload.role = editFields.role
      if (editFields.active !== undefined) payload.active = editFields.active
      if (editFields.newPassword) payload.newPassword = editFields.newPassword
      await userApi.update(id, payload)
      setEditId(null)
      await load()
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function saveNewUser() {
    if (!newUser.username.trim() || !newUser.password) {
      setError('Username and password are required')
      return
    }
    setSaving(true)
    setError('')
    try {
      await userApi.create(newUser)
      setNewUser({ username: '', password: '', role: 'VIEWER' })
      setShowAdd(false)
      await load()
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-2xl w-full max-w-2xl mx-4 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">User Management</h2>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xl leading-none">&times;</button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-6 py-4 space-y-4">
          {error && (
            <div className="text-sm text-red-400 bg-red-900/20 border border-red-800 rounded px-3 py-2">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-[var(--text-muted)] text-sm">Loading…</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[var(--text-muted)] border-b border-[var(--border)]">
                  <th className="pb-2 pr-4">Username</th>
                  <th className="pb-2 pr-4">Role</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2"></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-[var(--border)] last:border-0">
                    {editId === u.id ? (
                      <>
                        <td className="py-3 pr-4 text-[var(--text-primary)] font-medium">{u.username}</td>
                        <td className="py-3 pr-4">
                          <select
                            className="bg-[var(--bg)] border border-[var(--border)] rounded px-2 py-1 text-[var(--text-primary)] text-xs"
                            value={editFields.role}
                            onChange={(e) => setEditFields((f) => ({ ...f, role: e.target.value }))}
                            disabled={u.username === currentUsername}
                          >
                            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                          </select>
                        </td>
                        <td className="py-3 pr-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editFields.active}
                              onChange={(e) => setEditFields((f) => ({ ...f, active: e.target.checked }))}
                              disabled={u.username === currentUsername}
                              className="accent-indigo-500"
                            />
                            <span className={editFields.active ? 'text-green-400' : 'text-gray-500'}>
                              {editFields.active ? 'Active' : 'Inactive'}
                            </span>
                          </label>
                        </td>
                        <td className="py-3">
                          <div className="flex flex-col gap-1">
                            <input
                              type="password"
                              placeholder="New password (optional)"
                              className="bg-[var(--bg)] border border-[var(--border)] rounded px-2 py-1 text-[var(--text-primary)] text-xs w-48"
                              value={editFields.newPassword}
                              onChange={(e) => setEditFields((f) => ({ ...f, newPassword: e.target.value }))}
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => saveEdit(u.id)}
                                disabled={saving}
                                className="text-xs px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded disabled:opacity-50"
                              >
                                Save
                              </button>
                              <button
                                onClick={cancelEdit}
                                className="text-xs px-3 py-1 bg-[var(--surface-2)] hover:bg-[var(--border)] text-[var(--text-primary)] rounded"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-3 pr-4 text-[var(--text-primary)] font-medium">
                          {u.username}
                          {u.username === currentUsername && (
                            <span className="ml-2 text-xs text-[var(--text-muted)]">(you)</span>
                          )}
                        </td>
                        <td className="py-3 pr-4"><Badge role={u.role} /></td>
                        <td className="py-3 pr-4">
                          <span className={u.active ? 'text-green-400 text-xs' : 'text-gray-500 text-xs'}>
                            {u.active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3">
                          <button
                            onClick={() => startEdit(u)}
                            className="text-xs text-indigo-400 hover:text-indigo-300 underline"
                          >
                            Edit
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Add user form */}
          {showAdd && (
            <div className="border border-[var(--border)] rounded-lg p-4 space-y-3 bg-[var(--surface-2)]">
              <p className="text-sm font-medium text-[var(--text-primary)]">New User</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[var(--text-muted)] block mb-1">Username</label>
                  <input
                    className="w-full bg-[var(--bg)] border border-[var(--border)] rounded px-3 py-1.5 text-sm text-[var(--text-primary)]"
                    value={newUser.username}
                    onChange={(e) => setNewUser((u) => ({ ...u, username: e.target.value }))}
                    placeholder="e.g. jsmith"
                  />
                </div>
                <div>
                  <label className="text-xs text-[var(--text-muted)] block mb-1">Password</label>
                  <input
                    type="password"
                    className="w-full bg-[var(--bg)] border border-[var(--border)] rounded px-3 py-1.5 text-sm text-[var(--text-primary)]"
                    value={newUser.password}
                    onChange={(e) => setNewUser((u) => ({ ...u, password: e.target.value }))}
                    placeholder="Min 8 characters"
                  />
                </div>
                <div>
                  <label className="text-xs text-[var(--text-muted)] block mb-1">Role</label>
                  <select
                    className="w-full bg-[var(--bg)] border border-[var(--border)] rounded px-3 py-1.5 text-sm text-[var(--text-primary)]"
                    value={newUser.role}
                    onChange={(e) => setNewUser((u) => ({ ...u, role: e.target.value }))}
                  >
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={saveNewUser}
                  disabled={saving}
                  className="text-sm px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded disabled:opacity-50"
                >
                  Create User
                </button>
                <button
                  onClick={() => { setShowAdd(false); setError('') }}
                  className="text-sm px-4 py-1.5 bg-[var(--surface)] hover:bg-[var(--border)] text-[var(--text-primary)] rounded border border-[var(--border)]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[var(--border)] flex justify-between items-center">
          <button
            onClick={() => { setShowAdd(true); setEditId(null); setError('') }}
            disabled={showAdd}
            className="text-sm px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded disabled:opacity-40"
          >
            + Add User
          </button>
          <button
            onClick={onClose}
            className="text-sm px-4 py-1.5 bg-[var(--surface-2)] hover:bg-[var(--border)] text-[var(--text-primary)] rounded border border-[var(--border)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
