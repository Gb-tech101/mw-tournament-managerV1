
import type { ReactNode } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'

type AppShellProps = {
  title: string
  activeModule: string
  onNavigate: (module: string) => void
  children: ReactNode
}

export default function AppShell({
  title,
  activeModule,
  onNavigate,
  children
}: AppShellProps) {
  return (
    <div className="app-shell">
      <Sidebar
        activeModule={activeModule}
        onNavigate={onNavigate}
      />

      <div className="main-area">
        <Header title={title} />

        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  )
}
