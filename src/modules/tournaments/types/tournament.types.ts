
/**
 * MW Tournament Manager V1
 * Módulo: Torneos
 *
 * Define los tipos de datos utilizados
 * para administrar las competiciones.
 */

// Formatos disponibles en Modern Warships
export type TournamentFormat =
  | '1vs1'
  | '2vs2'
  | '3vs3'
  | '4vs4'
  | '5vs5'

// Estado general del torneo
export type TournamentStatus =
  | 'pending'
  | 'active'
  | 'finished'

// Estructura de un torneo
export interface Tournament {
  id: string

  name: string

  server: string

  format: TournamentFormat

  status: TournamentStatus

  discordUrl: string

  notes: string

  createdAt: string

  updatedAt: string
}

// Datos necesarios para crear un torneo
export type CreateTournamentInput = Pick<
  Tournament,
  | 'name'
  | 'server'
  | 'format'
  | 'status'
  | 'discordUrl'
  | 'notes'
>

// Datos que podrán modificarse
export type UpdateTournamentInput =
  Partial<CreateTournamentInput>

// Formatos disponibles para formularios
export const TOURNAMENT_FORMATS: TournamentFormat[] = [
  '1vs1',
  '2vs2',
  '3vs3',
  '4vs4',
  '5vs5'
]

// Estados disponibles
export const TOURNAMENT_STATUSES: {
  value: TournamentStatus
  label: string
}[] = [
  {
    value: 'pending',
    label: 'Pendiente'
  },
  {
    value: 'active',
    label: 'Activo'
  },
  {
    value: 'finished',
    label: 'Finalizado'
  }
]
