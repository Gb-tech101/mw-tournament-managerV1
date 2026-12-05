
import type {
  Opponent
} from '../types/opponent.types'

import type {
  OpponentStats
} from '../services/opponentStats.service'

import './OpponentCard.css'

interface OpponentCardProps {
  opponent: Opponent
  stats: OpponentStats
  onEdit: (opponent: Opponent) => void
  onDelete: (opponent: Opponent) => void
  onViewHistory: (opponent: Opponent) => void
}

export default function OpponentCard({
  opponent,
  stats,
  onEdit,
  onDelete,
  onViewHistory
}: OpponentCardProps) {

  const isActive = opponent.status === 'active'

  // Obtener las iniciales del rival
  const initials = opponent.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join('')

  return (
    <article className="opponent-card">
      {/* ENCABEZADO */}
      <div className="opponent-card-header">
        <div className="opponent-card-identity">
          <div className="opponent-card-avatar">
            {initials || '?'}
          </div>

          <div className="opponent-card-name">
            <h3>{opponent.name}</h3>

            <span>
              {opponent.clanTag
                ? `Clan: ${opponent.clanTag}`
                : 'Sin etiqueta de clan'}
            </span>
          </div>
        </div>

        <span
          className={
            isActive
              ? 'opponent-card-status opponent-card-status-active'
              : 'opponent-card-status opponent-card-status-inactive'
          }
        >
          {isActive ? 'Activo' : 'Inactivo'}
        </span>
      </div>

      {/* INFORMACIÓN DEL RIVAL */}
      <div className="opponent-card-info">
        <div className="opponent-card-field">
          <span>Servidor</span>

          <strong>
            {opponent.server || 'No especificado'}
          </strong>
        </div>

        <div className="opponent-card-field">
          <span>Discord</span>

          <strong>
            {opponent.discord || 'No registrado'}
          </strong>
        </div>
      </div>
      
      
      {/* ESTADÍSTICAS DE ENFRENTAMIENTOS */}
      <div className="opponent-card-stats">
      <h4>Estadísticas de enfrentamientos</h4>

        <div className="opponent-card-stats-grid">
          <div>
            <span>Partidos</span>
            <strong>{stats.totalMatches}</strong>
          </div>

          <div>
            <span>Victorias</span>
            <strong>{stats.victories}</strong>
          </div>

          <div>
            <span>Derrotas</span>
            <strong>{stats.defeats}</strong>
          </div>

          <div>
            <span>Empates</span>
            <strong>{stats.draws}</strong>
          </div>
        </div>

        <div className="opponent-card-winrate">
          <div className="opponent-card-winrate-label">
            <span>Porcentaje de victorias</span>
            <strong>{stats.winRate}%</strong>
          </div>

          <div className="opponent-card-progress">
            <div
              className="opponent-card-progress-fill"
              style={{ width: `${stats.winRate}%` }}
            />
          </div>
        </div>

        <p className="opponent-card-pending">
          Partidos pendientes: {stats.pending}
        </p>
      </div>

      {/* OBSERVACIONES */}
      {opponent.notes && (
        <div className="opponent-card-notes">
          <span>Observaciones</span>
          <p>{opponent.notes}</p>
        </div>
      )}

      {/* FECHA DE REGISTRO */}
      <div className="opponent-card-created">
        Registrado el{' '}
        {new Date(opponent.createdAt).toLocaleDateString(
          'es-PE',
          {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          }
        )}
      </div>

      {/* ACCIONES */}
      <div className="opponent-card-actions">

        <button
          type="button"
          className="opponent-card-history-button"
          onClick={() => onViewHistory(opponent)}
        >
          Ver historial
        </button>

        <button
          type="button"
          className="opponent-card-edit"
          onClick={() => onEdit(opponent)}
        >
          Editar
        </button>

        <button
          type="button"
          className="opponent-card-delete"
          onClick={() => onDelete(opponent)}
        >
          Eliminar
        </button>
      </div>
    </article>
  )
}
