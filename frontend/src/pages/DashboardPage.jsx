import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

const ROLE_BADGE = {
  ADMIN: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  PRIVILEGED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  VIEWER: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
}

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-foreground tracking-tight">NADC Migration Tracker</h1>
          <p className="text-xs text-muted-foreground">Prod deployment target: <span className="text-primary font-medium">Aug 15</span></p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">{user?.username}</span>
          <span className={`text-xs font-medium border px-2 py-0.5 rounded-full ${ROLE_BADGE[user?.role] ?? ''}`}>
            {user?.role}
          </span>
          <button
            onClick={handleLogout}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors ml-2"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="p-8">
        <div className="max-w-2xl mx-auto mt-16 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Stage 1 Complete</h2>
          <p className="text-muted-foreground mb-1">Authentication is working end to end.</p>
          <p className="text-sm text-muted-foreground">
            Logged in as <span className="text-foreground font-medium">{user?.username}</span> with role{' '}
            <span className={`font-medium border px-1.5 py-0.5 rounded text-xs ${ROLE_BADGE[user?.role] ?? ''}`}>
              {user?.role}
            </span>
          </p>
          <p className="text-sm text-muted-foreground mt-6">Task board coming in Stage 2.</p>
        </div>
      </main>
    </div>
  )
}
