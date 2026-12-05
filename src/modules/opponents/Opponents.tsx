
import { useMemo, useState } from 'react'

import OpponentForm from './components/OpponentForm'
import OpponentCard from './components/OpponentCard'

import { opponentService } from './services/opponent.service'

import { matchService } from '../matches/services/match.service'

import {
  calculateOpponentStats
} from './services/opponentStats.service'

import type {
  Opponent,
  CreateOpponentInput,
  OpponentStatus
} from './types/opponent.types'

import OpponentHistory from './components/OpponentHistory'

import {
  tournamentService
} from '../tournaments/services/tournament.service'

import type {
  Tournament
} from '../tournaments/types/tournament.types'

import './Opponents.css'

type StatusFilter = 'all' | OpponentStatus

export default function Opponents() {
  const [opponents, setOpponents] = useState<Opponent[]>(
    () => opponentService.getAll()
  )

  // Obtener partidos para calcular estadísticas
  const [matches, setMatches] = useState(
  () => matchService.getAll()
  )

  const [tournaments] = useState<Tournament[]>(
  () => tournamentService.getAll()
  )


  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>('all')

  const [showForm, setShowForm] = useState(false)
  const [editingOpponent, setEditingOpponent] =
    useState<Opponent | null>(null)

  const [historyOpponent, setHistoryOpponent] =
  useState<Opponent | null>(null)

  const [error, setError] = useState('')

  // Estadísticas generales
  const totalOpponents = opponents.length

  const activeOpponents = opponents.filter(
    opponent => opponent.status === 'active'
  ).length

  const inactiveOpponents =
    totalOpponents - activeOpponents

  // Búsqueda y filtros
  const filteredOpponents = useMemo(() => {
    const query = search.trim().toLowerCase()

    return opponents
      .filter(opponent => {
        const matchesSearch =
          opponent.name.toLowerCase().includes(query) ||
          opponent.clanTag.toLowerCase().includes(query) ||
          opponent.server.toLowerCase().includes(query) ||
          opponent.discord.toLowerCase().includes(query)

        const matchesStatus =
          statusFilter === 'all' ||
          opponent.status === statusFilter

        return matchesSearch && matchesStatus
      })
      .sort((a, b) =>
        a.name.localeCompare(b.name)
      )
  }, [opponents, search, statusFilter])

  // Guardar cambios en localStorage
  function persistOpponents(next: Opponent[]): boolean {
    const saved = opponentService.saveAll(next)

    if (!saved) {
      setError(
        'No se pudieron guardar los cambios. Inténtalo nuevamente.'
      )
      return false
    }

    setOpponents(next)
    setError('')
    return true
  }

  
  // Actualizar partidos y estadísticas desde almacenamiento
  function refreshMatchData() {
    setMatches(matchService.getAll())
  }

    // Abrir historial de un rival
  function handleViewHistory(opponent: Opponent) {
  refreshMatchData()
  setHistoryOpponent(opponent)
  }

  // Cerrar historial
  function handleCloseHistory() {
    setHistoryOpponent(null)
  }

  // Abrir formulario de registro
  function handleCreate() {
    setEditingOpponent(null)
    setShowForm(true)
    setError('')
  }

  // Abrir formulario de edición
  function handleEdit(opponent: Opponent) {
    setEditingOpponent(opponent)
    setShowForm(true)
    setError('')
  }

  // Cerrar formulario
  function handleCancel() {
    setShowForm(false)
    setEditingOpponent(null)
  }

  // Crear o actualizar rival
  function handleSave(data: CreateOpponentInput) {
    const now = new Date().toISOString()

    if (editingOpponent) {
      const next = opponents.map(opponent =>
        opponent.id === editingOpponent.id
          ? {
              ...opponent,
              ...data,
              updatedAt: now
            }
          : opponent
      )

      if (!persistOpponents(next)) return
    } else {
      const newOpponent: Opponent = {
        id: crypto.randomUUID(),
        ...data,
        createdAt: now,
        updatedAt: now
      }

      if (!persistOpponents([...opponents, newOpponent])) {
        return
      }
    }

    setShowForm(false)
    setEditingOpponent(null)
  }

  // Eliminar rival con confirmación
  
  // Eliminar un rival sin perder referencias históricas
  function handleDelete(opponent: Opponent) {

    // Consultar los partidos guardados más recientes
    const currentMatches = matchService.getAll()

    // Buscar partidos vinculados al rival
    const linkedMatches = currentMatches.filter(
      match => match.opponentId === opponent.id
    )

    // Bloquear eliminación si tiene historial
    if (linkedMatches.length > 0) {
      window.alert(
        `No puedes eliminar a "${opponent.name}".\n\n` +
        `Tiene ${linkedMatches.length} partido(s) vinculado(s).\n\n` +
        'Para conservar el historial, puedes editar ' +
        'el rival y cambiar su estado a Inactivo.'
      )

      return
    }

    // Confirmar eliminación de rivales sin partidos
    const confirmed = window.confirm(
      `¿Estás seguro de eliminar a "${opponent.name}"?\n\n` +
      'Este rival no tiene partidos vinculados.\n' +
      'Esta acción no se puede deshacer.'
    )

    if (!confirmed) return

    const next = opponents.filter(
      item => item.id !== opponent.id
    )

    if (persistOpponents(next)) {
      // Cerrar el historial si estaba abierto
      // para el rival que acabamos de eliminar
      if (historyOpponent?.id === opponent.id) {
        setHistoryOpponent(null)
      }
    }
  }


  return (
    <div className="opponents-page">
      {/* ENCABEZADO */}
      <header className="opponents-header">
        <div>
          <span className="eyebrow">
            ADMINISTRACIÓN DE EQUIPOS
          </span>

          <h2>Gestión de Rivales</h2>

          <p>
            Registra y administra los equipos o jugadores
            contrincantes de tus torneos.
          </p>
        </div>

        <button
          type="button"
          className="opponents-create-button"
          onClick={handleCreate}
        >
          + Nuevo rival
        </button>
      </header>

      {/* ESTADÍSTICAS */}
      <section className="opponents-summary">
        <div className="opponents-summary-card">
          <span>Total de rivales</span>
          <strong>{totalOpponents}</strong>
        </div>

        <div className="opponents-summary-card">
          <span>Rivales activos</span>
          <strong>{activeOpponents}</strong>
        </div>

        <div className="opponents-summary-card">
          <span>Rivales inactivos</span>
          <strong>{inactiveOpponents}</strong>
        </div>
      </section>

      {/* MENSAJES DE ERROR */}
      {error && (
        <div className="opponents-error" role="alert">
          {error}
        </div>
      )}

      {/* FORMULARIO */}
      {showForm && (
        <OpponentForm
          key={editingOpponent?.id ?? 'new'}
          initialData={editingOpponent ?? undefined}
          onSubmit={handleSave}
          onCancel={handleCancel}
        />
      )}

      {/* HISTORIAL DEL RIVAL SELECCIONADO */}
      {historyOpponent && (
        <OpponentHistory
          opponent={historyOpponent}
          matches={matches}
          tournaments={tournaments}
          onClose={handleCloseHistory}
        />
      )}

      {/* BÚSQUEDA Y FILTROS */}
      <section className="opponents-toolbar">
        <div className="opponents-search">
          <label htmlFor="opponents-search-input">
            Buscar rival
          </label>

          <input
            id="opponents-search-input"
            type="search"
            value={search}
            onChange={event =>
              setSearch(event.target.value)
            }
            placeholder="Nombre, clan, servidor o Discord..."
          />
        </div>

        <div className="opponents-filter">
          <label htmlFor="opponents-status-filter">
            Filtrar por estado
          </label>

          <select
            id="opponents-status-filter"
            value={statusFilter}
            onChange={event =>
              setStatusFilter(
                event.target.value as StatusFilter
              )
            }
          >
            <option value="all">Todos</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
        </div>
      </section>

      {/* RESULTADOS */}
      <div className="opponents-results-heading">
        <h3>Rivales registrados</h3>

        <span>
          {filteredOpponents.length} resultado(s)
        </span>
      </div>

      {filteredOpponents.length === 0 ? (
        <section className="opponents-empty">
          <div className="opponents-empty-icon">
            ♙
          </div>

          <h3>
            {totalOpponents === 0
              ? 'Todavía no tienes rivales registrados'
              : 'No se encontraron rivales'}
          </h3>

          <p>
            {totalOpponents === 0
              ? 'Comienza registrando tu primer equipo o jugador contrincante.'
              : 'Prueba con otro nombre o cambia los filtros de búsqueda.'}
          </p>
        </section>
      ) : (
        <section className="opponents-grid">
          {filteredOpponents.map(opponent => (
            <OpponentCard
              key={opponent.id}
              opponent={opponent}
              stats={calculateOpponentStats(opponent.id, matches)}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onViewHistory={handleViewHistory}
            />
          ))}
        </section>
      )}
    </div>
  )
}
