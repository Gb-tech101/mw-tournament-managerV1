
import type {
  Match
} from '../../matches/types/match.types'

// Estadísticas de enfrentamientos por rival
export interface OpponentStats {
  opponentId: string
  totalMatches: number
  victories: number
  defeats: number
  draws: number
  pending: number
  winRate: number
}

// Calcular estadísticas de un rival
export function calculateOpponentStats(
  opponentId: string,
  matches: Match[]
): OpponentStats {

  // Buscar únicamente partidos vinculados al rival
  const opponentMatches = matches.filter(
    match => match.opponentId === opponentId
  )

  const totalMatches = opponentMatches.length

  const victories = opponentMatches.filter(
    match => match.result === 'victory'
  ).length

  const defeats = opponentMatches.filter(
    match => match.result === 'defeat'
  ).length

  const draws = opponentMatches.filter(
    match => match.result === 'draw'
  ).length

  const pending = opponentMatches.filter(
    match => match.result === 'pending'
  ).length

  // Solo los partidos finalizados cuentan
  // para calcular el porcentaje de victorias
  const completedMatches =
    victories + defeats + draws

  const winRate =
    completedMatches > 0
      ? Number(
          ((victories / completedMatches) * 100).toFixed(1)
        )
      : 0

  return {
    opponentId,
    totalMatches,
    victories,
    defeats,
    draws,
    pending,
    winRate
  }
}

// Recuperar historial de partidos de un rival
export function getOpponentMatchHistory(
  opponentId: string,
  matches: Match[]
): Match[] {

  return matches
    .filter(match => match.opponentId === opponentId)
    .sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    )
}
