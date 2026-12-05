
import { useEffect, useMemo, useState } from 'react'

import MatchForm from './components/MatchForm'
import MatchCard from './components/MatchCard'

import {
  MATCH_STATUSES
} from './types/match.types'

import type {
  Match,
  MatchStatus,
  CreateMatchInput
} from './types/match.types'

import {
  tournamentService
} from '../tournaments/services/tournament.service'

import type {
  Tournament
} from '../tournaments/types/tournament.types'

import {
  matchService
} from './services/match.service'

import {
  opponentService
} from '../opponents/services/opponent.service'

import type {
  Opponent
} from '../opponents/types/opponent.types'

import './Matches.css'

interface MatchesProps {
  selectedMatchId?: string | null
  onSelectedMatchHandled?: () => void
}

export default function Matches({
  selectedMatchId,
  onSelectedMatchHandled
}: MatchesProps) {

  // Torneos disponibles
  const [tournaments] = useState<Tournament[]>(
    () => tournamentService.getAll()
  )
  
  // Cargar rivales registrados
  const [opponents] = useState<Opponent[]>(
    () => opponentService.getAll()
  )

  // Cargar los partidos guardados al abrir el módulo
  const [matches, setMatches] = useState<Match[]>(
    () => matchService.getAll()
  )

  // Guardar automáticamente cuando cambien los partidos
  useEffect(() => {
    const saved = matchService.saveAll(matches)

    if (!saved) {
      console.error(
        'No se pudieron guardar los cambios de partidos.'
      )
    }
  }, [matches])


  // Control del formulario
  const [showForm, setShowForm] = useState(false)
  const [editingMatch, setEditingMatch] =
    useState<Match | null>(null)

  // Búsqueda y filtros
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] =
    useState<MatchStatus | 'all'>('all')

  const [tournamentFilter, setTournamentFilter] =
    useState('all')

  // Estadísticas
  const stats = useMemo(() => ({
    total: matches.length,
    waiting: matches.filter(
      match => match.status === 'waiting'
    ).length,
    scheduling: matches.filter(
      match => match.status === 'scheduling'
    ).length,
    scheduled: matches.filter(
      match => match.status === 'scheduled'
    ).length
  }), [matches])

  // Filtrar partidos
  const filteredMatches = useMemo(() => {
    const term = search.trim().toLowerCase()

    return matches.filter(match => {
      const tournament = tournaments.find(
        item => item.id === match.tournamentId
      )

      const matchesSearch =
        match.myTeam.toLowerCase().includes(term) ||
        match.opponent.toLowerCase().includes(term) ||
        (tournament?.name.toLowerCase().includes(term) ?? false)

      const matchesStatus =
        statusFilter === 'all' ||
        match.status === statusFilter

      const matchesTournament =
        tournamentFilter === 'all' ||
        match.tournamentId === tournamentFilter

      return (
        matchesSearch &&
        matchesStatus &&
        matchesTournament
      )
    })
  }, [
    matches,
    tournaments,
    search,
    statusFilter,
    tournamentFilter
  ])

  function openCreateForm() {
    setEditingMatch(null)
    setShowForm(true)
  }

  function openEditForm(match: Match) {
    setEditingMatch(match)
    setShowForm(true)
  }

  // Abrir el partido seleccionado desde Calendario
  useEffect(() => {
    if (!selectedMatchId) {
      return
    }

    const selectedMatch = matches.find(
      match => match.id === selectedMatchId
    )

    if (selectedMatch) {
      setEditingMatch(selectedMatch)
      setShowForm(true)
    } else {
      console.warn(
        'No se encontró el partido seleccionado:',
      selectedMatchId
      )
    }

    onSelectedMatchHandled?.()
  }, [selectedMatchId, matches, onSelectedMatchHandled])
  
  function closeForm() {
    setEditingMatch(null)
    setShowForm(false)
  }

  function handleSubmit(data: CreateMatchInput) {
    const now = new Date().toISOString()

    if (editingMatch) {
      setMatches(previous =>
        previous.map(match =>
          match.id === editingMatch.id
            ? {
                ...match,
                ...data,
                updatedAt: now
              }
            : match
        )
      )
    } else {
      const newMatch: Match = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now
      }

      setMatches(previous => [
        newMatch,
        ...previous
      ])
    }

    closeForm()
  }

  function handleDelete(match: Match) {
    const confirmed = window.confirm(
      `¿Deseas eliminar el partido "${match.myTeam} vs ${match.opponent}"?`
    )

    if (!confirmed) {
      return
    }

    setMatches(previous =>
      previous.filter(item => item.id !== match.id)
    )
  }

  const tournamentStats = [
    {
      label: 'Total de partidos',
      value: stats.total,
      icon: '⚔'
    },
    {
      label: 'Esperando match',
      value: stats.waiting,
      icon: '◷'
    },
    {
      label: 'Acordando horario',
      value: stats.scheduling,
      icon: '◉'
    },
    {
      label: 'Horario hecho',
      value: stats.scheduled,
      icon: '✓'
    }
  ]

  return (
    <div className="matches-page">
      <div className="matches-page-header">
        <div>
          <span className="eyebrow">
            CENTRO DE ENFRENTAMIENTOS
          </span>

          <h2>Gestión de Partidos</h2>

          <p>
            Registra enfrentamientos, coordina horarios
            y administra tus partidas de Modern Warships.
          </p>
        </div>

        {!showForm && tournaments.length > 0 && (
          <button
            type="button"
            className="matches-create-btn"
            onClick={openCreateForm}
          >
            + Nuevo partido
          </button>
        )}
      </div>

      {showForm ? (
        <MatchForm
          key={editingMatch?.id ?? 'new'}
          tournaments={tournaments}
          opponents={opponents}
          initialData={
            editingMatch
              ? {
                  tournamentId: editingMatch.tournamentId,
                  format: editingMatch.format,
                  myTeam: editingMatch.myTeam,
                  opponent: editingMatch.opponent,
                  opponentId: editingMatch.opponentId ?? null,
                  status: editingMatch.status,
                  scheduledAt: editingMatch.scheduledAt,
                  result: editingMatch.result,
                  notes: editingMatch.notes
                }
              : undefined
          }
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      ) : (
        <>
          <section className="matches-stats-grid">
            {tournamentStats.map(stat => (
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

          {tournaments.length === 0 ? (
            <div className="matches-empty">
              <span className="matches-empty-icon">
                🏆
              </span>

              <h3>Primero registra un torneo</h3>

              <p>
                Para crear partidos necesitas tener
                al menos un torneo registrado.
                Ingresa al módulo Torneos y crea uno.
              </p>
            </div>
          ) : (
            <>
              <section className="matches-filters">
                <input
                  type="text"
                  placeholder="Buscar equipo, rival o torneo..."
                  value={search}
                  onChange={event =>
                    setSearch(event.target.value)
                  }
                />

                <select
                  value={statusFilter}
                  onChange={event =>
                    setStatusFilter(
                      event.target.value as
                        MatchStatus | 'all'
                    )
                  }
                >
                  <option value="all">
                    Todos los estados
                  </option>

                  {MATCH_STATUSES.map(status => (
                    <option
                      key={status.value}
                      value={status.value}
                    >
                      {status.label}
                    </option>
                  ))}
                </select>

                <select
                  value={tournamentFilter}
                  onChange={event =>
                    setTournamentFilter(event.target.value)
                  }
                >
                  <option value="all">
                    Todos los torneos
                  </option>

                  {tournaments.map(tournament => (
                    <option
                      key={tournament.id}
                      value={tournament.id}
                    >
                      {tournament.name}
                    </option>
                  ))}
                </select>
              </section>

              {filteredMatches.length === 0 ? (
                <div className="matches-empty">
                  <span className="matches-empty-icon">
                    ⚔
                  </span>

                  <h3>
                    {matches.length === 0
                      ? 'Todavía no hay partidos'
                      : 'No se encontraron partidos'}
                  </h3>

                  <p>
                    {matches.length === 0
                      ? 'Presiona Nuevo partido para registrar tu primer enfrentamiento.'
                      : 'Prueba cambiando los filtros o la búsqueda.'}
                  </p>
                </div>
              ) : (
                <section className="matches-list">
                  {filteredMatches.map(match => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      tournament={tournaments.find(
                        tournament =>
                          tournament.id === match.tournamentId
                      )}
                      onEdit={openEditForm}
                      onDelete={handleDelete}
                    />
                  ))}
                </section>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
