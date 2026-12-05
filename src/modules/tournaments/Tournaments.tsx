
import { useEffect, useMemo, useState } from 'react'

import { tournamentService } from './services/tournament.service'

import TournamentCard from './components/TournamentCard'
import TournamentForm from './components/TournamentForm'

import type {
  Tournament,
  TournamentStatus,
  CreateTournamentInput
} from './types/tournament.types'

import './Tournaments.css'

type StatusFilter = TournamentStatus | 'all'

export default function Tournaments() {
  const [tournaments, setTournaments] = useState<Tournament[]>(
    () => tournamentService.getAll()
  )
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const [showForm, setShowForm] = useState(false)
  const [editingTournament, setEditingTournament] =
    useState<Tournament | null>(null)

  const [deleteTarget, setDeleteTarget] =
    useState<Tournament | null>(null)
  
  useEffect(() => {
    const saved = tournamentService.saveAll(tournaments)

    if (!saved) {
      console.error(
        'No se pudieron guardar los cambios de los torneos.'
      )
    }
  }, [tournaments])

  const stats = useMemo(() => ({
    total: tournaments.length,
    active: tournaments.filter(t => t.status === 'active').length,
    pending: tournaments.filter(t => t.status === 'pending').length,
    finished: tournaments.filter(t => t.status === 'finished').length,
  }), [tournaments])

  const filteredTournaments = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return tournaments.filter(tournament => {
      const matchesSearch =
        tournament.name.toLocaleLowerCase().includes(query) ||
        tournament.server.toLocaleLowerCase().includes(query) ||
        tournament.format.toLocaleLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'all' ||
        tournament.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [tournaments, search, statusFilter])

  function openCreateForm() {
    setEditingTournament(null)
    setShowForm(true)
  }

  function openEditForm(tournament: Tournament) {
    setEditingTournament(tournament)
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingTournament(null)
  }

  function handleSave(data: CreateTournamentInput) {
    const now = new Date().toISOString()

    if (editingTournament) {
      setTournaments(previous =>
        previous.map(tournament =>
          tournament.id === editingTournament.id
            ? {
                ...tournament,
                ...data,
                updatedAt: now
              }
            : tournament
        )
      )
    } else {
      const newTournament: Tournament = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now
      }

      setTournaments(previous => [
        newTournament,
        ...previous
      ])
    }

    closeForm()
  }

  function confirmDelete() {
    if (!deleteTarget) return

    setTournaments(previous =>
      previous.filter(
        tournament => tournament.id !== deleteTarget.id
      )
    )

    setDeleteTarget(null)
  }

  return (
    <div className="tournaments-page">
      <div className="tournaments-page-heading">
        <div>
          <span className="tournaments-eyebrow">
            MODERN WARSHIPS
          </span>
          <h1>Gestión de Torneos</h1>
          <p>
            Organiza tus competiciones, formatos y estados
            desde un solo lugar.
          </p>
        </div>

        <button
          type="button"
          className="tournament-btn-primary"
          onClick={openCreateForm}
        >
          + Nuevo torneo
        </button>
      </div>

      <div className="tournaments-stats">
        <div className="tournaments-stat">
          <span>Total de torneos</span>
          <strong>{stats.total}</strong>
        </div>

        <div className="tournaments-stat">
          <span>Activos</span>
          <strong>{stats.active}</strong>
        </div>

        <div className="tournaments-stat">
          <span>Pendientes</span>
          <strong>{stats.pending}</strong>
        </div>

        <div className="tournaments-stat">
          <span>Finalizados</span>
          <strong>{stats.finished}</strong>
        </div>
      </div>

      {showForm && (
        <TournamentForm
          key={editingTournament?.id ?? 'new'}
          initialData={
            editingTournament
              ? {
                  name: editingTournament.name,
                  server: editingTournament.server,
                  format: editingTournament.format,
                  status: editingTournament.status,
                  discordUrl: editingTournament.discordUrl,
                  notes: editingTournament.notes
                }
              : undefined
          }
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      <div className="tournaments-toolbar">
        <input
          type="search"
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Buscar por nombre, servidor o formato..."
          aria-label="Buscar torneos"
        />

        <select
          value={statusFilter}
          onChange={event =>
            setStatusFilter(event.target.value as StatusFilter)
          }
          aria-label="Filtrar por estado"
        >
          <option value="all">Todos los estados</option>
          <option value="active">Activos</option>
          <option value="pending">Pendientes</option>
          <option value="finished">Finalizados</option>
        </select>
      </div>

      {filteredTournaments.length === 0 ? (
        <div className="tournaments-empty">
          <span className="tournaments-empty-icon">🏆</span>

          <h2>
            {tournaments.length === 0
              ? 'Todavía no hay torneos'
              : 'No se encontraron torneos'}
          </h2>

          <p>
            {tournaments.length === 0
              ? 'Crea tu primer torneo para comenzar.'
              : 'Prueba con otra búsqueda o filtro.'}
          </p>
        </div>
      ) : (
        <div className="tournaments-grid">
          {filteredTournaments.map(tournament => (
            <TournamentCard
              key={tournament.id}
              tournament={tournament}
              onEdit={openEditForm}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {deleteTarget && (
        <div
          className="tournaments-modal-backdrop"
          role="presentation"
        >
          <div
            className="tournaments-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-tournament-title"
            aria-describedby="delete-tournament-description"
          >
            <h2 id="delete-tournament-title">
              ¿Eliminar torneo?
            </h2>

            <p id="delete-tournament-description">
              Se eliminará "{deleteTarget.name}".
              Esta acción no se puede deshacer.
            </p>

            <div className="tournament-form-actions">
              <button
                type="button"
                className="tournament-btn-secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="tournament-btn-danger"
                onClick={confirmDelete}
              >
                Eliminar torneo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
