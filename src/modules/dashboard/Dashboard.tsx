
import { useState } from 'react'

import {
  dashboardService
} from './services/dashboard.service'

import type {
  DashboardData
} from './services/dashboard.service'

import {
  tournamentService
} from '../tournaments/services/tournament.service'

// Etiquetas de los estados de torneos
const tournamentStatusLabels = {
  pending: 'Pendiente',
  active: 'Activo',
  finished: 'Finalizado'
}

// Formatear fechas de partidos
function formatMatchDate(value: string | null): string {
  if (!value) {
    return 'Por confirmar'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Fecha no válida'
  }

  return date.toLocaleString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}

export default function Dashboard() {
  // Cargar datos reales al abrir el Dashboard
  const [dashboardData] = useState<DashboardData>(
    () => dashboardService.getDashboardData()
  )

  const {
    stats,
    recentTournaments,
    matchStats,
    upcomingMatches,
    formatCounts,
  } = dashboardData

  const [tournaments] = useState(
    () => tournamentService.getAll()
  )

  // Indicadores de partidos
  const matchStatCards = [
    {
      label: 'Total de partidos',
      value: matchStats.totalMatches,
      icon: '⚔'
    },
    {
      label: 'Esperando match',
      value: matchStats.waitingMatches,
      icon: '◷'
    },
    {
      label: 'Acordando horario',
      value: matchStats.schedulingMatches,
      icon: '◉'
    },
    {
      label: 'Horario hecho',
      value: matchStats.scheduledMatches,
      icon: '✓'
    }
  ]

  // Indicadores de torneos
  const tournamentStatCards = [
    {
      label: 'Total de torneos',
      value: stats.totalTournaments,
      icon: '🏆'
    },
    {
      label: 'Torneos activos',
      value: stats.activeTournaments,
      icon: '●'
    },
    {
      label: 'Torneos pendientes',
      value: stats.pendingTournaments,
      icon: '◷'
    },
    {
      label: 'Torneos finalizados',
      value: stats.finishedTournaments,
      icon: '✓'
    }
  ]
  
  // Contadores reales por formato
  const gameFormats = [
    '1vs1',
    '2vs2',
    '3vs3',
    '4vs4',
    '5vs5'
  ] as const

  const gameFormatCounts = gameFormats.map(format => ({
    format,
    count: formatCounts[format]
  }))


  return (
    <div className="dashboard">
      {/* BIENVENIDA */}
      <section className="welcome-panel">
        <div>
          <span className="eyebrow">
            CENTRO DE OPERACIONES
          </span>

          <h2>
            Control de torneos y enfrentamientos
          </h2>

          <p>
            Organiza tus competiciones, coordina horarios
            y administra tus próximos partidos de Modern Warships.
          </p>
        </div>

        <div className="welcome-symbol">MW</div>
      </section>

      {/* ESTADÍSTICAS REALES DE PARTIDOS */}
      <section className="stats-grid">
        {matchStatCards.map(stat => (
          <article
            className="stat-card"
            key={stat.label}
          >
            <div className="stat-top">
              <span>{stat.label}</span>
              <span className="stat-icon">
                {stat.icon}
              </span>
            </div>

            <strong>{stat.value}</strong>
            <small>Partidos registrados</small>
          </article>
        ))}
      </section>

      {/* ESTADÍSTICAS DE TORNEOS */}
      <section className="dashboard-tournaments">
        <div className="panel-heading">
          <h3>Resumen de Torneos</h3>
          <span>COMPETICIONES</span>
        </div>

        <div className="stats-grid">
          {tournamentStatCards.map(stat => (
            <article
              className="stat-card"
              key={stat.label}
            >
              <div className="stat-top">
                <span>{stat.label}</span>
                <span className="stat-icon">
                  {stat.icon}
                </span>
              </div>

              <strong>{stat.value}</strong>
              <small>Datos reales registrados</small>
            </article>
          ))}
        </div>
      </section>

      {/* TORNEOS RECIENTES */}
      <section className="panel">
        <div className="panel-heading">
          <h3>Torneos recientes</h3>
          <span>ÚLTIMOS REGISTROS</span>
        </div>

        {recentTournaments.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🏆</span>
            <strong>
              Todavía no hay torneos registrados
            </strong>
            <p>
              Los torneos que registres aparecerán
              automáticamente aquí.
            </p>
          </div>
        ) : (
          <div className="dashboard-recent-list">
            {recentTournaments.map(tournament => (
              <div
                className="dashboard-recent-item"
                key={tournament.id}
              >
                <div className="dashboard-recent-info">
                  <strong>{tournament.name}</strong>
                  <span>
                    {tournament.server} · {tournament.format}
                  </span>
                </div>

                <span
                  className={`tournament-status tournament-status-${tournament.status}`}
                >
                  {tournamentStatusLabels[tournament.status]}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* PRÓXIMOS PARTIDOS Y FORMATOS */}
      <section className="dashboard-grid">
        <article className="panel">
          <div className="panel-heading">
            <h3>Próximos partidos</h3>
            <span>AGENDA</span>
          </div>

          {upcomingMatches.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">▣</span>
              <strong>
                No hay partidos programados
              </strong>
              <p>
                Los enfrentamientos con horario confirmado
                aparecerán aquí automáticamente.
              </p>
            </div>
          ) : (
            <div className="dashboard-recent-list">
              {upcomingMatches.map(match => {
                const tournament = tournaments.find(
                  item => item.id === match.tournamentId
                )

                return (
                  <div
                    className="dashboard-recent-item"
                    key={match.id}
                  >
                    <div className="dashboard-recent-info">
                      <strong>
                        {match.myTeam} vs {match.opponent}
                      </strong>

                      <span>
                        {tournament?.name ??
                          'Torneo no disponible'} · {match.format}
                      </span>

                      <span>
                        {formatMatchDate(match.scheduledAt)}
                      </span>
                    </div>

                    <span className="match-status match-status-scheduled">
                      Horario hecho
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </article>

        <article className="panel">
          <div className="panel-heading">
            <h3>Formatos de juego</h3>
            <span>MODOS</span>
          </div>

          <div className="format-list">
            {gameFormatCounts.map(item => (
              <div
                className="format-row"
                key={item.format}
              >
                <span>{item.format}</span>
                <span>
                  {item.count} partidos
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  )
}
