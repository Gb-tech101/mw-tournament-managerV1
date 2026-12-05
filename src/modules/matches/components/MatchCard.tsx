
import type {
  Tournament
} from '../../tournaments/types/tournament.types'

import type {
  Match,
  MatchStatus,
  MatchResult
} from '../types/match.types'

import './MatchCard.css'

type MatchCardProps = {
  match: Match
  tournament?: Tournament
  onEdit: (match: Match) => void
  onDelete: (match: Match) => void
}

const statusLabels: Record<MatchStatus, string> = {
  waiting: 'Esperando match',
  scheduling: 'Acordando horario',
  scheduled: 'Horario hecho'
}

const resultLabels: Record<MatchResult, string> = {
  pending: 'Sin resultado',
  victory: 'Victoria',
  defeat: 'Derrota',
  draw: 'Empate'
}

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

export default function MatchCard({
  match,
  tournament,
  onEdit,
  onDelete
}: MatchCardProps) {
  const tournamentName =
    tournament?.name ?? 'Torneo no disponible'

  const scheduledDate =
    match.status === 'scheduled'
      ? formatMatchDate(match.scheduledAt)
      : 'Por confirmar'

  return (
    <article className="match-card">
      <div className="match-card-header">
        <div className="match-card-title">
          <span className="match-card-icon">
            ⚔
          </span>

          <div className="match-card-heading">
            <h3>
              {match.myTeam} vs {match.opponent}
            </h3>

            <p>{tournamentName}</p>
          </div>
        </div>

        <span
          className={`match-status match-status-${match.status}`}
        >
          {statusLabels[match.status]}
        </span>
      </div>

      <div className="match-card-details">
        <div className="match-card-detail">
          <span>Formato</span>
          <strong>{match.format}</strong>
        </div>

        <div className="match-card-detail">
          <span>Fecha y hora</span>
          <strong>{scheduledDate}</strong>
        </div>
      </div>

      <div className="match-card-result">
        <span>Resultado</span>

        <span
          className={`match-result match-result-${match.result}`}
        >
          {resultLabels[match.result]}
        </span>
      </div>

      {match.notes && (
        <p className="match-card-notes">
          {match.notes}
        </p>
      )}

      <div className="match-card-actions">
        <button
          type="button"
          className="match-card-edit"
          onClick={() => onEdit(match)}
        >
          Editar
        </button>

        <button
          type="button"
          className="match-card-delete"
          onClick={() => onDelete(match)}
        >
          Eliminar
        </button>
      </div>
    </article>
  )
}
