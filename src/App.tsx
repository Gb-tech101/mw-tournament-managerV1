
import { useState } from 'react'

import AppShell from './components/layout/AppShell'

import Dashboard from './modules/dashboard/Dashboard'
import Tournaments from './modules/tournaments/Tournaments'
import Matches from './modules/matches/Matches'
import Calendar from './modules/calendar/Calendar'
import Opponents from './modules/opponents/Opponents'

import './App.css'

const moduleTitles: Record<string, string> = {
  dashboard: 'Dashboard',
  tournaments: 'Torneos',
  matches: 'Partidos',
  calendar: 'Calendario',
  opponents: 'Rivales',
  notifications: 'Notificaciones',
  history: 'Historial',
  settings: 'Configuración'
}

function App() {
  const [activeModule, setActiveModule] =
    useState('dashboard')

  const [selectedMatchId, setSelectedMatchId] =
    useState<string | null>(null)

  function navigateToMatch(matchId: string) {
    setSelectedMatchId(matchId)
    setActiveModule('matches')
  }

  function renderModule() {
    switch (activeModule) {
      case 'dashboard':
        return <Dashboard />

      case 'tournaments':
        return <Tournaments />

      case 'matches':
        return (
          <Matches
            selectedMatchId={selectedMatchId}
            onSelectedMatchHandled={() => setSelectedMatchId(null)}
          />
        )
      
      case 'calendar':
        return (
          <Calendar
            onNavigateToMatches={navigateToMatch}
          />
        )

      case 'opponents':
        return <Opponents />
        
      default:
        return (
          <section className="panel module-placeholder">
            <span className="eyebrow">
              MÓDULO EN PREPARACIÓN
            </span>

            <h2>{moduleTitles[activeModule]}</h2>

            <p>
              Este módulo se implementará
              en las próximas etapas.
            </p>
          </section>
        )
    }
  }

  return (
    <AppShell
      title={moduleTitles[activeModule]}
      activeModule={activeModule}
      onNavigate={setActiveModule}
    >
      {renderModule()}
    </AppShell>
  )
}

export default App
