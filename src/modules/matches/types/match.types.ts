
/**
 * MW Tournament Manager V1
 * Módulo: Partidos
 *
 * Tipos y estructuras para gestionar
 * enfrentamientos de Modern Warships.
 */

import type {
  TournamentFormat
} from '../../tournaments/types/tournament.types'

// Estados de coordinación del partido
export type MatchStatus =
  | 'waiting'
  | 'scheduling'
  | 'scheduled'

// Resultado del enfrentamiento
export type MatchResult =
  | 'pending'
  | 'victory'
  | 'defeat'
  | 'draw'

// Estructura principal de un partido
export interface Match {
  id: string

  // Identificador del torneo asociado
  tournamentId: string

  // Formato del enfrentamiento
  format: TournamentFormat

  // Participantes
  myTeam: string
  opponent: string

  // Estado de coordinación
  status: MatchStatus

  // Fecha y hora acordadas, si existen
  scheduledAt: string | null

  // Resultado del partido
  result: MatchResult

  // Información adicional
  notes: string

  // Fechas de registro
  createdAt: string
  updatedAt: string

  
  // ID del rival registrado en el módulo Rivales
  // null significa que todavía no está vinculado
  opponentId?: string | null

}

// Datos para crear un partido
export type CreateMatchInput = Pick<
  Match,
  | 'tournamentId'
  | 'format'
  | 'myTeam'
  | 'opponent'
  | 'status'
  | 'scheduledAt'
  | 'result'
  | 'notes'
>& {
  opponentId?: string | null
}

// Datos para actualizar un partido
export type UpdateMatchInput =
  Partial<CreateMatchInput>

// Estados de coordinación disponibles
export const MATCH_STATUSES: {
  value: MatchStatus
  label: string
}[] = [
  {
    value: 'waiting',
    label: 'Esperando match'
  },
  {
    value: 'scheduling',
    label: 'Acordando horario'
  },
  {
    value: 'scheduled',
    label: 'Horario hecho'
  }
]

// Resultados disponibles
export const MATCH_RESULTS: {
  value: MatchResult
  label: string
}[] = [
  {
    value: 'pending',
    label: 'Sin resultado'
  },
  {
    value: 'victory',
    label: 'Victoria'
  },
  {
    value: 'defeat',
    label: 'Derrota'
  },
  {
    value: 'draw',
    label: 'Empate'
  }
]
