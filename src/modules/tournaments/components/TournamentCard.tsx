
import type {
  Tournament,
  TournamentStatus
} from '../types/tournament.types'

import './TournamentCard.css'

type TournamentCardProps = {
  tournament: Tournament
  onEdit: (tournament: Tournament) => void
  onDelete: (tournament: Tournament) => void
}

const statusLabels: Record<TournamentStatus, string> = {
  pending: 'Pendiente',
  active: 'Activo',
  finished: 'Finalizado'
}

export default function TournamentCard({
  tournament,
  onEdit,
  onDelete
}: TournamentCardProps) {
  const createdDate = new Date(
    tournament.createdAt
  ).toLocaleDateString('es-PE')

  return (
    <article className="tournament-card">
      <div className="tournament-card-header">
        <div className="tournament-card-title">
          <span className="tournament-card-icon">
            🏆
          </span>

          <div>
            <h3>{tournament.name}</h3>
            <p>{tournament.server}</p>
          </div>
        </div>

        <span
          className={`tournament-status tournament-status-${tournament.status}`}
        >
          {statusLabels[tournament.status]}
        </span>
      </div>

      <div className="tournament-card-details">
        <div className="tournament-card-detail">
          <span>Formato</span>
          <strong>{tournament.format}</strong>
        </div>

        <div className="tournament-card-detail">
          <span>Fecha de registro</span>
          <strong>{createdDate}</strong>
        </div>
      </div>

      {tournament.notes && (
        <p className="tournament-card-notes">
          {tournament.notes}
        </p>
      )}

      <div className="tournament-card-actions">
        {tournament.discordUrl && (
          <a
            href={tournament.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tournament-card-link"
          >
            Discord ↗
          </a>
        )}

        <div className="tournament-card-buttons">
          <button
            type="button"
            className="tournament-card-edit"
            onClick={() => onEdit(tournament)}
          >
            Editar
          </button>

          <button
            type="button"
            className="tournament-card-delete"
            onClick={() => onDelete(tournament)}
          >
            Eliminar
          </button>
        </div>
      </div>
    </article>
  )
}
